from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from organization.models import Department, AssetCategory
from assets.models import Asset

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed database with demo data'

    def handle(self, *args, **options):
        eng     = Department.objects.get_or_create(name='Engineering')[0]
        hr      = Department.objects.get_or_create(name='Human Resources')[0]
        ops     = Department.objects.get_or_create(name='Operations')[0]
        finance = Department.objects.get_or_create(name='Finance')[0]
        design  = Department.objects.get_or_create(name='Design')[0]

        laptop_cat    = AssetCategory.objects.get_or_create(name='Laptops',       defaults={'extra_fields': {}})[0]
        phone_cat     = AssetCategory.objects.get_or_create(name='Mobile Phones', defaults={'extra_fields': {}})[0]
        furniture_cat = AssetCategory.objects.get_or_create(name='Furniture',     defaults={'extra_fields': {}})[0]
        monitor_cat   = AssetCategory.objects.get_or_create(name='Monitors',      defaults={'extra_fields': {}})[0]
        vehicle_cat   = AssetCategory.objects.get_or_create(name='Vehicles',      defaults={'extra_fields': {}})[0]

        def make_user(email, password, name, role, dept=None):
            if User.objects.filter(email=email).exists():
                return
            if role == 'admin':
                User.objects.create_superuser(email=email, password=password, name=name)
            else:
                User.objects.create_user(email=email, password=password, name=name, role=role, department=dept)

        make_user('admin@assetflow.com',    'admin123', 'Admin User',     'admin')
        make_user('manager@assetflow.com',  'pass123',  'Neev Kapoor',    'asset_manager',   eng)
        make_user('head.eng@assetflow.com', 'pass123',  'Riya Sharma',    'department_head', eng)
        make_user('head.hr@assetflow.com',  'pass123',  'Vikram Nair',    'department_head', hr)
        make_user('alice@assetflow.com',    'pass123',  'Alice Johnson',  'employee',        eng)
        make_user('bob@assetflow.com',      'pass123',  'Bob Smith',      'employee',        hr)
        make_user('carol@assetflow.com',    'pass123',  'Carol White',    'employee',        eng)
        make_user('david@assetflow.com',    'pass123',  'David Lee',      'employee',        finance)
        make_user('eva@assetflow.com',      'pass123',  'Eva Martinez',   'employee',        design)
        make_user('frank@assetflow.com',    'pass123',  'Frank Brown',    'employee',        ops)
        make_user('grace@assetflow.com',    'pass123',  'Grace Kim',      'employee',        ops)
        make_user('henry@assetflow.com',    'pass123',  'Henry Patel',    'employee',        finance)

        assets_data = [
            {'name': 'MacBook Pro 14',     'category': laptop_cat,    'serial_number': 'MBP-001',    'condition': 'excellent', 'location': 'Floor 2',  'is_bookable': False},
            {'name': 'Dell XPS 15',        'category': laptop_cat,    'serial_number': 'DXP-001',    'condition': 'good',      'location': 'Floor 2',  'is_bookable': False},
            {'name': 'ThinkPad X1 Carbon', 'category': laptop_cat,    'serial_number': 'TPX-001',    'condition': 'good',      'location': 'Floor 3',  'is_bookable': False},
            {'name': 'HP EliteBook 850',   'category': laptop_cat,    'serial_number': 'HPE-001',    'condition': 'fair',      'location': 'Storage',  'is_bookable': False},
            {'name': 'iPhone 15 Pro',      'category': phone_cat,     'serial_number': 'IPH-001',    'condition': 'good',      'location': 'Storage',  'is_bookable': False},
            {'name': 'Samsung Galaxy S24', 'category': phone_cat,     'serial_number': 'SGS-001',    'condition': 'excellent', 'location': 'Storage',  'is_bookable': False},
            {'name': 'Conference Room A',  'category': furniture_cat, 'serial_number': 'CR-A',       'condition': 'good',      'location': 'Floor 1',  'is_bookable': True},
            {'name': 'Conference Room B',  'category': furniture_cat, 'serial_number': 'CR-B',       'condition': 'good',      'location': 'Floor 2',  'is_bookable': True},
            {'name': 'Standing Desk 3A',   'category': furniture_cat, 'serial_number': 'SD-3A',      'condition': 'good',      'location': 'Floor 3',  'is_bookable': True},
            {'name': 'Dell 27 4K Monitor', 'category': monitor_cat,   'serial_number': 'DLM-001',    'condition': 'excellent', 'location': 'Floor 2',  'is_bookable': False},
            {'name': 'LG UltraWide 34',    'category': monitor_cat,   'serial_number': 'LGM-001',    'condition': 'good',      'location': 'Floor 3',  'is_bookable': False},
            {'name': 'Toyota Innova',      'category': vehicle_cat,   'serial_number': 'MH01AB1234', 'condition': 'good',      'location': 'Basement', 'is_bookable': True},
        ]
        for d in assets_data:
            if not Asset.objects.filter(serial_number=d['serial_number']).exists():
                Asset.objects.create(**d)

        self.stdout.write(self.style.SUCCESS('Seeded successfully!'))
        self.stdout.write('')
        self.stdout.write('EMAIL                       PASSWORD   ROLE')
        self.stdout.write('admin@assetflow.com         admin123   Admin')
        self.stdout.write('manager@assetflow.com       pass123    Asset Manager')
        self.stdout.write('head.eng@assetflow.com      pass123    Dept Head - Engineering')
        self.stdout.write('head.hr@assetflow.com       pass123    Dept Head - HR')
        self.stdout.write('alice@assetflow.com         pass123    Employee - Engineering')
        self.stdout.write('bob@assetflow.com           pass123    Employee - HR')
        self.stdout.write('carol@assetflow.com         pass123    Employee - Engineering')
        self.stdout.write('david@assetflow.com         pass123    Employee - Finance')
        self.stdout.write('eva@assetflow.com           pass123    Employee - Design')
        self.stdout.write('frank@assetflow.com         pass123    Employee - Operations')
        self.stdout.write('grace@assetflow.com         pass123    Employee - Operations')
        self.stdout.write('henry@assetflow.com         pass123    Employee - Finance')
