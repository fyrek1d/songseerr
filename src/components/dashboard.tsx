import { HardDrive, Shield, Activity, CheckCheck, Database, AlertCircle } from 'lucide-react';

const mockStats = {
  active: 15,
  completed: 247,
  downloads: 3025,
  attention: 3,
  healthy: true,
  system: '72% used',
  integrations: ['Jellyfin', 'Lidarr', 'Navidrome'] as string[],
};

const statCards = [
  { title: 'Active Requests', value: mockStats.active, icon: Activity, description: 'Pending + Approved' },
  { title: 'Completed', value: mockStats.completed, icon: CheckCheck, description: 'Fulfilled requests' },
  { title: 'Library Items', value: mockStats.downloads, icon: Database, description: 'Tracks in Navidrome' },
  { title: 'Needs Attention', value: mockStats.attention, icon: AlertCircle, description: 'Declined requests' },
  {
    title: 'System Health',
    value: mockStats.healthy ? 'Healthy' : 'Degraded',
    icon: Shield,
    description: mockStats.healthy
      ? 'Connected: ' + mockStats.integrations.join(', ')
      : 'Check integrations',
  },
  { title: 'Media Storage', value: mockStats.system, icon: HardDrive, description: 'Used on disk' },
];

export default function Dashboard() {
  return (
    <div className='space-y-8 flex flex-col'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div className='flex items-center gap-3'>
          <div className='p-2 bg-primary/10 rounded-xl text-primary'>
            <Shield className='h-5 w-5' />
          </div>
          <div>
            <h2 className='text-2xl sm:text-3xl font-bold text-foreground'>Dashboard</h2>
            <p className='text-sm text-muted-foreground'>Overview of your music request system</p>
          </div>
        </div>
        <a
          href='#'
          className='inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors cursor-not-allowed opacity-50'
          aria-disabled='true'
        >
          View All Requests (Demo)
        </a>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5'>
        {statCards.map((card, index) => (
          <div key={index} className='relative bg-card rounded-xl border border-border flex items-start justify-between gap-4 p-5 sm:p-6 transition-all duration-200 hover:border-primary/40 hover:bg-card/80 card-hover'>
            <div className='min-w-0'>
              <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2'>{card.title}</p>
              <p className='text-3xl sm:text-4xl font-bold text-foreground leading-none'>{card.value}</p>
              {card.description && <p className='text-xs text-muted-foreground mt-2'>{card.description}</p>}
            </div>
            <div className='flex-shrink-0 p-3 rounded-xl bg-primary/10 text-primary'>
              <card.icon className='h-6 w-6' />
            </div>
          </div>
        ))}
      </div>

      {/* Recent Requests section omitted for demo */}
    </div>
  );
}