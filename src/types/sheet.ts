/** Directory metadata only. AGNEX does not store any sheet's questions. */
export interface SheetResource {
  id: string
  name: string
  creator: string
  /** null when the count could not be confirmed. */
  totalQuestions: number | null
  /** null is a placeholder for a link that has not been verified. */
  url: string | null
}
