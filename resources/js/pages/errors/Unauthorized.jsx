import { Link } from 'react-router-dom';

export default function Unauthorized() {
    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center">
            <div className="text-center">
                <h1 className="display-1">403</h1>
                <p className="lead">Unauthorized access</p>
                <Link to="/" className="btn btn-primary">Go Home</Link>
            </div>
        </div>
    );
}
