import SportCard from '../SportCard'

export default function SportCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      <SportCard 
        sport="Cricket"
        videoCount={8}
        latestScore={85}
        lastActivity={new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)}
        onClick={() => console.log("Cricket card clicked")}
      />
      <SportCard 
        sport="Football"
        videoCount={12}
        latestScore={72}
        lastActivity={new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)}
        onClick={() => console.log("Football card clicked")}
      />
      <SportCard 
        sport="Athletics"
        videoCount={5}
        latestScore={91}
        lastActivity={new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)}
        onClick={() => console.log("Athletics card clicked")}
      />
    </div>
  )
}