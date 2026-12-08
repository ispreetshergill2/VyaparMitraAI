interface NavbarProps {
  title?: string;
}

export default function Navbar({ title = "Hackathon Starter" }: NavbarProps) {
  return (
    <nav className="navbar">
      <h2>{title}</h2>
      <span className="navbar-status">
        <span className="status-dot"></span>
        Ready to build
      </span>
    </nav>
  );
}
