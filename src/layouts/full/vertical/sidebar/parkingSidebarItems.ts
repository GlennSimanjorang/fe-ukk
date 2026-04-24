import type { PermissionNode } from 'src/types/auth';

interface SidebarItem {
  heading?: string;
  id?: number | string;
  name?: string;
  title?: string;
  icon?: string;
  url?: string;
  children?: SidebarItem[];
  disabled?: boolean;
  isPro?: boolean;
  requiredPermission?: PermissionNode;
}

const sidebarItems: SidebarItem[] = [
  {
    heading: 'PARKIR',
    children: [
      {
        id: 1,
        name: 'Dashboard',
        icon: 'solar:home-2-linear',
        url: '/',
      },
      {
        id: 2,
        name: 'Gate',
        icon: 'solar:card-linear',
        url: '/parking/gates',
        requiredPermission: 'gate.view',
      },
      {
        id: 3,
        name: 'Zona',
        icon: 'solar:map-linear',
        url: '/parking/zone',
        requiredPermission: 'zone.view',
      },
      {
        id: 4,
        name: 'Tarif',
        icon: 'solar:tag-linear',
        url: '/parking/fee',
        requiredPermission: 'fee.view',
      },
      {
        id: 5,
        name: 'Transaksi',
        icon: 'solar:wallet-linear',
        url: '/parking/transaction',
        requiredPermission: 'transaction.view',
      },
    ],
  },
  {
    heading: 'MANAJEMEN',
    children: [
      // {
      //   id: 7,
      //   name: 'Override',
      //   icon: 'solar:shield-linear',
      //   url: '/management/override',
      //   requiredPermission: 'override.perform',
      // },
      {
        id: 8,
        name: 'Pengguna',
        icon: 'solar:user-linear',
        url: '/users',
        requiredPermission: 'user.view',
      },
      // {
      //   id: 9,
      //   name: 'Laporan',
      //   icon: 'solar:chart-linear',
      //   url: '/management/report',
      //   requiredPermission: 'report.view',
      // },
      {
        id: 10,
        name: 'Audit Log',
        icon: 'solar:list-linear',
        url: '/audit-logs',
        requiredPermission: 'audit.read',
      },
      // {
      //   id: 11,
      //   name: 'Konfigurasi',
      //   icon: 'solar:settings-linear',
      //   url: '/management/config',
      //   requiredPermission: 'config.edit',
      // },
    ],
  },
];

export default sidebarItems;
