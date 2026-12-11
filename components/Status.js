export default function Status({ loading, error }) {
  if (loading) return <div className="loading-state" role="status"><div className="loader"></div>Loading...</div>;
  if (error) return <div className="error-state" role="alert">{error}</div>;
  return null;
}
