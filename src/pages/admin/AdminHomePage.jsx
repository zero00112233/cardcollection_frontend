
import { useAdminSession } from "../../api/Context/AdminSessionContext";

function AdminHomePage() {

  const { user } = useAdminSession();

  return (
    <section className="admin-overview">

      <header className="admin-page-header">

        <p className="admin-page-eyebrow">
          Gyűjteménykezelés
        </p>

        <h1>Áttekintés</h1>

        <p>
          Üdvözöllek, {user.name}!
        </p>

      </header>

      <section className="admin-content-panel">

        <h2>A gyűjtemény kezelése</h2>

        <p>
          Az adminisztrációs felületen kezelheted majd
          a gyűjtemény kártyapaklijait, fényképeit,
          leírásait és eladási beállításait.
        </p>

      </section>

    </section>
  );
}

export default AdminHomePage;
