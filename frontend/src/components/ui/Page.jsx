// sets the tab title (and optional description) for a page.
// React 19 moves <title> and <meta> into <head> on its own.
export default function Page({ title, description, children }) {
  return (
    <>
      <title>{`${title} · AlterKNITive`}</title>
      {description && <meta name="description" content={description} />}
      {children}
    </>
  )
}
