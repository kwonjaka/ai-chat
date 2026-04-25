export default function SkeletonSessions() {
  return (
    <div className="px-2 space-y-1 animate-pulse">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="px-3 py-2.5 rounded-lg">
          <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-4/5 mb-1.5" />
          <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded w-2/5" />
        </div>
      ))}
    </div>
  )
}
