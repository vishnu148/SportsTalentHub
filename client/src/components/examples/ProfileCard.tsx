import ProfileCard from '../ProfileCard'

export default function ProfileCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      {/* Coach Profile */}
      <ProfileCard 
        id="coach1"
        name="Rahul Sharma"
        role="coach"
        sport={["Cricket", "Baseball"]}
        location="Mumbai, India"
        isVerified={true}
        bio="Former national cricket player with 15+ years coaching experience. Specialized in batting techniques and mental conditioning."
        followersCount={1250}
        joinedDate={new Date(2020, 5, 15)}
        badges={["Pro Level", "Verified", "Expert"]}
        experienceYears={15}
        onConnect={() => console.log("Connect with coach clicked")}
        onMessage={() => console.log("Message coach clicked")}
      />
      
      {/* Athlete Profile */}
      <ProfileCard 
        id="athlete1"
        name="Priya Patel"
        role="athlete"
        sport="Athletics"
        location="Delhi, India"
        bio="Sprint specialist focusing on 100m and 200m events. Looking to improve technique and break personal records."
        followersCount={450}
        joinedDate={new Date(2023, 2, 10)}
        badges={["Rising Star", "Consistent"]}
        onConnect={() => console.log("Follow athlete clicked")}
        onMessage={() => console.log("Message athlete clicked")}
        isConnected={false}
      />
      
      {/* Verified Coach */}
      <ProfileCard 
        id="coach2"
        name="Sarah Johnson"
        role="coach"
        sport={["Weightlifting", "Powerlifting"]}
        location="London, UK"
        isVerified={true}
        bio="Olympic weightlifting coach with expertise in strength training and injury prevention."
        followersCount={2100}
        joinedDate={new Date(2019, 8, 22)}
        badges={["Olympic Coach", "Certified", "Expert"]}
        experienceYears={20}
        onConnect={() => console.log("Connect with Olympic coach clicked")}
        onMessage={() => console.log("Message Olympic coach clicked")}
        isConnected={true}
      />
    </div>
  )
}