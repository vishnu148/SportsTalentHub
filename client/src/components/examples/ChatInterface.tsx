import ChatInterface from '../ChatInterface'

export default function ChatInterfaceExample() {
  return (
    <div className="max-w-2xl mx-auto p-4">
      <ChatInterface
        recipientName="Rahul Sharma"
        recipientRole="coach"
        isOnline={true}
        onSendMessage={(content) => console.log("Message sent:", content)}
      />
    </div>
  )
}