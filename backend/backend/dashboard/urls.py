from django.urls import path
from .views import (
    KPIView, UtilizationReportView,
    MaintenanceFrequencyView, AllocationSummaryView, BookingHeatmapView,
)

urlpatterns = [
    path('dashboard/kpis/', KPIView.as_view()),
    path('reports/utilization/', UtilizationReportView.as_view()),
    path('reports/maintenance-frequency/', MaintenanceFrequencyView.as_view()),
    path('reports/allocation-summary/', AllocationSummaryView.as_view()),
    path('reports/booking-heatmap/', BookingHeatmapView.as_view()),
]
