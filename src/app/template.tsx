// Re-mounts on every navigation, so each page fades in instead of appearing abruptly.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="pageEnter">{children}</div>;
}
