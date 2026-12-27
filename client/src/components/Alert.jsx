const styles = {
  error: 'border-danger-line bg-danger-soft text-danger',
  success: 'border-success-line bg-success-soft text-success',
};

export default function Alert({ type = 'error', children }) {
  return (
    <p role="alert" className={`rounded-md border px-3 py-2 text-sm ${styles[type]}`}>
      {children}
    </p>
  );
}
