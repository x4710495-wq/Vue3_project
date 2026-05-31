import { fetchServerEvaluationsPage } from '@/api/evaluation'
import { mapApiEvaluationToStaffRow } from '@/utils/evaluationMapper'
import { evaluationsVersion } from '@/data/evaluationsVersion'

function bump() {
  evaluationsVersion.value += 1
}

/**
 * @param {{ page: number, pageSize: number }} query
 */
export async function loadStaffEvaluationsPage(query) {
  const data = await fetchServerEvaluationsPage({
    page: query.page,
    pageSize: query.pageSize,
  })
  return {
    total: data.total,
    rows: data.rows.map((r) => mapApiEvaluationToStaffRow(r)),
  }
}
