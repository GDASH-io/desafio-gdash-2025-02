import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, Star } from "lucide-react";

const Sidebar = () => {
  const linkBase =
    "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition hover:bg-accent";

  const linkActive = "bg-accent text-accent-foreground";

  return (
    <aside className="w-64 h-screen border-r bg-background p-4">
      <h1 className="text-xl font-bold mb-6">Weather Project</h1>

      <nav className="flex flex-col gap-2">
        <NavLink
          to="/"
          className={({ isActive }) =>
            isActive ? `${linkBase} ${linkActive}` : linkBase
          }
        >
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <NavLink
          to="/users"
          className={({ isActive }) =>
            isActive ? `${linkBase} ${linkActive}` : linkBase
          }
        >
          <Users size={18} />
          Usuários
        </NavLink>

        <NavLink
          to="/star-wars"
          className={({ isActive }) =>
            isActive ? `${linkBase} ${linkActive}` : linkBase
          }
        >
          <Star size={18} />
          Star Wars
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
