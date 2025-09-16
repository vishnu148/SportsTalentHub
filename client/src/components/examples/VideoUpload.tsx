import VideoUpload from '../VideoUpload'

export default function VideoUploadExample() {
  return (
    <div className="max-w-2xl mx-auto p-4">
      <VideoUpload onVideoUpload={(file, sport) => console.log("Upload:", file.name, "Sport:", sport)} />
    </div>
  )
}