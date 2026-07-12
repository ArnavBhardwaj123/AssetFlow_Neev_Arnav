from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Count, Q
from django.db.models.functions import TruncDate, TruncMonth, ExtractWeekDay


class KPIView(APIView):
    def get(self, request):
        from assets.models import Asset
        from allocations.models import Allocation, TransferRequest
        from bookings.models import Booking
        from maintenance.models import MaintenanceRequest

        now = timezone.now()

        overdue_qs = Allocation.objects.filter(
            status='active',
            expected_return_date__lt=now.date(),
        ).select_related('asset')

        upcoming_qs = Allocation.objects.filter(
            status='active',
            expected_return_date__range=[now.date(), (now + timezone.timedelta(days=7)).date()],
        ).select_related('asset')

        return Response({
            'available': Asset.objects.filter(status='available').count(),
            'allocated': Asset.objects.filter(status='allocated').count(),
            'maintenance_today': MaintenanceRequest.objects.filter(
                status__in=['approved', 'technician_assigned', 'in_progress']
            ).count(),
            'active_bookings': Booking.objects.filter(status__in=['upcoming', 'ongoing']).count(),
            'pending_transfers': TransferRequest.objects.filter(status='pending').count(),
            'upcoming_returns': [
                {
                    'allocation_id': a.id,
                    'asset_id': a.asset_id,
                    'asset_name': a.asset.name,
                    'return_date': a.expected_return_date,
                }
                for a in upcoming_qs
            ],
            'overdue_returns': [
                {
                    'allocation_id': a.id,
                    'asset': {'id': a.asset_id, 'tag': a.asset.tag, 'name': a.asset.name},
                    'expected_return_date': a.expected_return_date,
                }
                for a in overdue_qs
            ],
        })


class UtilizationReportView(APIView):
    def get(self, request):
        from assets.models import Asset
        total = Asset.objects.count() or 1
        allocated = Asset.objects.filter(status='allocated').count()
        rows = (
            Asset.objects
            .values('category__name')
            .annotate(
                total=Count('id'),
                allocated=Count('id', filter=Q(status='allocated')),
            )
            .order_by('-allocated')
        )
        top_categories = [
            {
                'name': r['category__name'] or 'Uncategorised',
                'rate': round(r['allocated'] / r['total'] * 100) if r['total'] else 0,
            }
            for r in rows
        ]
        return Response({
            'overall_utilization': f"{round(allocated / total * 100)}%",
            'period': 'All time',
            'top_categories': top_categories,
        })


class MaintenanceFrequencyView(APIView):
    def get(self, request):
        from maintenance.models import MaintenanceRequest
        monthly = (
            MaintenanceRequest.objects
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(count=Count('id'))
        )
        counts = [m['count'] for m in monthly]
        avg = round(sum(counts) / len(counts), 1) if counts else 0
        return Response({
            'average_per_month': avg,
            'period': 'All time',
        })


class AllocationSummaryView(APIView):
    def get(self, request):
        from allocations.models import Allocation
        active = Allocation.objects.filter(status='active').count()
        return Response({
            'active_allocations': active,
            'note': 'Currently active',
        })


class BookingHeatmapView(APIView):
    def get(self, request):
        from bookings.models import Booking
        WEEKDAYS = {1: 'Sunday', 2: 'Monday', 3: 'Tuesday', 4: 'Wednesday', 5: 'Thursday', 6: 'Friday', 7: 'Saturday'}

        peak_wd = (
            Booking.objects
            .annotate(wd=ExtractWeekDay('start_time'))
            .values('wd')
            .annotate(count=Count('id'))
            .order_by('-count')
            .first()
        )
        peak_month = (
            Booking.objects
            .annotate(month=TruncMonth('start_time'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('-count')
            .first()
        )
        total = Booking.objects.count()
        return Response({
            'peak_weekday': WEEKDAYS.get(peak_wd['wd'], 'N/A') if peak_wd else 'N/A',
            'peak_month': peak_month['month'].strftime('%B %Y') if peak_month and peak_month['month'] else 'N/A',
            'summary': f'{total} total bookings recorded',
        })
