import { useRouteError, isRouteErrorResponse, Link } from 'react-router-dom';

export default function RouteError() {
  const error = useRouteError();
  let title = 'Something went wrong';
  let message = 'An unexpected error occurred while loading this page.';

  if (isRouteErrorResponse(error)) {
    title = `${error.status} ${error.statusText}`;
    message = error.data?.message || message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="max-w-md text-sm text-brand-500">{message}</p>
      <Link to="/" className="btn-primary">Back to home</Link>
    </div>
  );
}
