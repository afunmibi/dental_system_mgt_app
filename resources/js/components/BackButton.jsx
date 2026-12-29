import { useLocation, useNavigate } from 'react-router-dom';

// Top-level landing pages where a back button would be meaningless.
const ROOTS = ['/', '/dentist', '/login', '/unauthorized'];

/**
 * A single back affordance rendered by the Layout on every routed page, so no
 * page can be a dead end. Falls back to the dashboard when there is no in-app
 * history to go back to (e.g. the user opened the URL directly).
 */
export default function BackButton() {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    if (ROOTS.includes(pathname)) return null;

    const canGoBack = (window.history.state?.idx ?? 0) > 0;

    return (
        <button
            type="button"
            className="btn btn-sm btn-outline-secondary mb-3"
            onClick={() => (canGoBack ? navigate(-1) : navigate('/'))}
        >
            <i className="bi bi-arrow-left me-1"></i> Back
        </button>
    );
}
