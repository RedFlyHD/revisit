interface StreakHeatmapProps {
  data: Array<{ date: string; count: number }>;
}

export function StreakHeatmap({ data }: StreakHeatmapProps) {
  // Generate last 60 days
  const days: Array<{ date: string; count: number }> = [];
  const today = new Date();
  
  for (let i = 59; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const existing = data.find(d => d.date === dateStr);
    days.push({ date: dateStr, count: existing?.count || 0 });
  }

  const getColor = (count: number) => {
    if (count === 0) return 'bg-gray-100 dark:bg-gray-800';
    if (count < 5) return 'bg-success-200 dark:bg-success-900/40';
    if (count < 10) return 'bg-success-400 dark:bg-success-700';
    return 'bg-success-600 dark:bg-success-500';
  };

  const weeks: Array<Array<{ date: string; count: number }>> = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
        <span>Moins</span>
        <div className="flex gap-1">
          <div className="w-3 h-3 bg-gray-100 dark:bg-gray-800 rounded-sm" />
          <div className="w-3 h-3 bg-success-200 dark:bg-success-900/40 rounded-sm" />
          <div className="w-3 h-3 bg-success-400 dark:bg-success-700 rounded-sm" />
          <div className="w-3 h-3 bg-success-600 dark:bg-success-500 rounded-sm" />
        </div>
        <span>Plus</span>
      </div>
      
      <div className="flex gap-1">
        {weeks.map((week, weekIdx) => (
          <div key={weekIdx} className="flex flex-col gap-1">
            {week.map((day, dayIdx) => {
              const date = new Date(day.date);
              
              return (
                <div
                  key={dayIdx}
                  className={`w-3 h-3 rounded-sm ${getColor(day.count)} transition-colors`}
                  title={`${date.toLocaleDateString('fr-FR')} - ${day.count} questions`}
                />
              );
            })}
          </div>
        ))}
      </div>
      
      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>{new Date(days[0].date).toLocaleDateString('fr-FR', { month: 'short' })}</span>
        <span>{new Date(days[days.length - 1].date).toLocaleDateString('fr-FR', { month: 'short' })}</span>
      </div>
    </div>
  );
}
