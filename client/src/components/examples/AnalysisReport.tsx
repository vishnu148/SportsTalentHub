import AnalysisReport from '../AnalysisReport'

export default function AnalysisReportExample() {
  const mockScores = [
    { category: "Posture", score: 85, maxScore: 100, trend: "up" as const },
    { category: "Technique", score: 72, maxScore: 100, trend: "neutral" as const },
    { category: "Speed", score: 68, maxScore: 100, trend: "down" as const },
    { category: "Consistency", score: 91, maxScore: 100, trend: "up" as const }
  ];

  const mockSuggestions = [
    {
      id: "1",
      category: "technique" as const,
      title: "Improve Backlift Angle",
      description: "Your backlift angle is slightly high at 75°. Try to keep it between 60-70° for better control and timing.",
      priority: "high" as const
    },
    {
      id: "2", 
      category: "posture" as const,
      title: "Head Stability",
      description: "Great head position throughout the shot. This contributes to your excellent consistency score.",
      priority: "low" as const
    },
    {
      id: "3",
      category: "speed" as const,
      title: "Increase Bat Speed",
      description: "Your bat speed could be improved by 15-20%. Focus on rotating your hips earlier in the swing.",
      priority: "medium" as const
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <AnalysisReport
        sport="Cricket"
        overallScore={79}
        scores={mockScores}
        suggestions={mockSuggestions}
        analysisDate={new Date(Date.now() - 30 * 60 * 1000)}
        aiSummary="Your cricket batting technique shows strong fundamentals with excellent head stability and consistent shot execution. The main area for improvement is backlift angle optimization, which could increase your scoring potential by 12-15%. Your footwork is solid, and timing has improved significantly since your last analysis. Focus on hip rotation for increased bat speed while maintaining your current consistency levels."
        onShareReport={() => console.log("Share report clicked")}
        onDownloadReport={() => console.log("Download report clicked")}
        onWatchVideo={() => console.log("Watch video clicked")}
      />
    </div>
  )
}