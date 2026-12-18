import { createClient } from '@supabase/supabase-js'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

/**
 * Update analytics for a competition after quiz completion
 */
export async function updateCompetitionAnalytics(competitionId: string) {
  const supabase = getSupabase()

  try {
    // Get total participants
    const { count: totalParticipants } = await supabase
      .from('gamispark_participants')
      .select('*', { count: 'exact', head: true })
      .eq('competition_id', competitionId)

    // Get total completed attempts
    const { count: totalAttempts } = await supabase
      .from('gamispark_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('competition_id', competitionId)
      .eq('status', 'completed')

    // Calculate completion rate
    const completionRate = totalParticipants && totalParticipants > 0
      ? ((totalAttempts || 0) / totalParticipants) * 100
      : 0

    // Get average score
    const { data: attempts } = await supabase
      .from('gamispark_attempts')
      .select('final_score')
      .eq('competition_id', competitionId)
      .eq('status', 'completed')

    const averageScore = attempts && attempts.length > 0
      ? attempts.reduce((sum, a) => sum + (a.final_score || 0), 0) / attempts.length
      : 0

    // Get highest and lowest scores
    const scores = attempts?.map(a => a.final_score || 0) || []
    const highestScore = scores.length > 0 ? Math.max(...scores) : 0
    const lowestScore = scores.length > 0 ? Math.min(...scores) : 0

    // Get average time
    const { data: attemptsWithTime } = await supabase
      .from('gamispark_attempts')
      .select('average_time_seconds')
      .eq('competition_id', competitionId)
      .eq('status', 'completed')

    const averageTime = attemptsWithTime && attemptsWithTime.length > 0
      ? attemptsWithTime.reduce((sum, a) => sum + (a.average_time_seconds || 0), 0) / attemptsWithTime.length
      : 0

    // Find most missed question
    const { data: allResponses } = await supabase
      .from('gamispark_responses')
      .select('question_id, is_correct')
      .in('attempt_id', attempts?.map(a => a.id) || [])

    const questionMisses = new Map<string, number>()
    allResponses?.forEach(r => {
      if (!r.is_correct) {
        questionMisses.set(r.question_id, (questionMisses.get(r.question_id) || 0) + 1)
      }
    })

    let mostMissedQuestionId: string | null = null
    let maxMisses = 0
    questionMisses.forEach((misses, questionId) => {
      if (misses > maxMisses) {
        maxMisses = misses
        mostMissedQuestionId = questionId
      }
    })

    // Upsert analytics
    const { error: upsertError } = await supabase
      .from('gamispark_analytics')
      .upsert({
        competition_id: competitionId,
        total_participants: totalParticipants || 0,
        total_attempts: totalAttempts || 0,
        completion_rate: completionRate,
        average_score: averageScore,
        highest_score: highestScore,
        lowest_score: lowestScore,
        average_time_seconds: averageTime,
        most_missed_question_id: mostMissedQuestionId,
        last_updated: new Date().toISOString()
      }, {
        onConflict: 'competition_id'
      })

    if (upsertError) {
      console.error('Error upserting analytics:', upsertError)
      throw upsertError
    }

    return { success: true }
  } catch (error) {
    console.error('Error updating competition analytics:', error)
    throw error
  }
}
