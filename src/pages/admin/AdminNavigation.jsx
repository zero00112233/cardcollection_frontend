
import { NavLink } from "react-router-dom";

/* =========================================
   Adminisztrációs menüpontok
   ========================================= */

const NAVIGATION_GROUPS = [
  {
    title: "Általános",
    items: [
      {
        label: "Áttekintés",
        path: "/admin",
        icon: "▦",
        enabled: true,
      },
    ],
  },
  {
    title: "Gyűjteménykezelés",
    items: [
      {
        label: "Paklik kezelése",
        path: "/admin/cards",
        icon: "♣",
        enabled: false,
      },
      {
        label: "Új pakli felvétele",
        path: "/admin/cards/new",
        icon: "＋",
        enabled: false,
      },
      {
        label: "Fényképek kezelése",
        path: "/admin/images",
        icon: "▧",
        enabled: false,
      },
      {
        label: "Eladó paklik",
        path: "/admin/for-sale",
        icon: "♦",
        enabled: false,
      },
    ],
  },
];

/* =========================================
   Navigációs komponens
   ========================================= */

function AdminNavigation({ onNavigate }) {

  return (
    <nav
      className="admin-navigation"
      aria-label="Adminisztrációs navigáció"
    >

      {NAVIGATION_GROUPS.map((group) => (

        <div
          className="admin-nav-group"
          key={group.title}
        >

          <p className="admin-nav-label">
            {group.title}
          </p>

          {group.items.map((item) => (

            item.enabled ? (

              <NavLink
                key={item.path}
                to={item.path}
                end
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
                onClick={onNavigate}
              >
                <span aria-hidden="true">
                  {item.icon}
                </span>

                {item.label}
              </NavLink>

            ) : (

              <span
                key={item.path}
                className="admin-nav-link admin-nav-disabled"
                role="link"
                aria-disabled="true"
                aria-label={`${item.label} – hamarosan`}
                title="Ez a funkció még fejlesztés alatt áll."
              >
                <span aria-hidden="true">
                  {item.icon}
                </span>

                {item.label}
              </span>

            )

          ))}

        </div>

      ))}

    </nav>
  );
}

export default AdminNavigation;
