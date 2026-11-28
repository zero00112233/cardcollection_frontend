import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="container text-center py-5">
      <h1>404</h1>

      <h2>Az oldal nem található</h2>

      <p>A keresett oldal nem létezik.</p>

      <Link to="/" className="btn btn-dark">
        Vissza a főoldalra
      </Link>
    </main>
  );
}