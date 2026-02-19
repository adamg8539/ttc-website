import './Header.css'

function Header() {
  return (
    <header className="topbar">
      <a href="#/" className="brand" aria-label="MTTC home">
        <span className="brand-mark">MTTC</span>
      </a>

      <nav className="main-nav" aria-label="Primary navigation">
        <a href="#" className="nav-link">
          Programs
        </a>

        <div className="nav-dropdown">
          <a href="#" className="nav-link nav-dropdown-trigger">
            Memberships
          </a>
          <div className="dropdown-menu" role="menu" aria-label="Memberships menu">
            <a href="#" className="dropdown-item" role="menuitem">
              Packages
            </a>
            <a href="#" className="dropdown-item" role="menuitem">
              Why Choose Us
            </a>
            <a href="#" className="dropdown-item" role="menuitem">
              Terms & Conditions
            </a>
          </div>
        </div>

        <a href="#" className="nav-link">
          Our Courts
        </a>
        <a href="#/coaches" className="nav-link">
          Coaches
        </a>
        <a href="#/bookings" className="nav-link">
          Bookings
        </a>
        <a href="#" className="nav-link">
          Login
        </a>
        <a href="#/bookings" className="nav-link nav-cta">
          Claim Free Session
        </a>
      </nav>
    </header>
  )
}

export default Header
