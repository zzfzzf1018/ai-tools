export function Notice({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  return (
    <div className="notice" role="status">
      <p>{message}</p>
      {onDismiss && (
        <button type="button" className="btn btn-quiet" onClick={onDismiss}>
          知道了
        </button>
      )}
    </div>
  );
}
