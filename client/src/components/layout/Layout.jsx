import Navbar from "./Navbar";
import Footer from "./Footer";

function Layout({ children, isLoggedIn, isAdmin,setIsLoggedIn  }) {
  return (
    <div className="app-root">
      <Navbar isLoggedIn={isLoggedIn} isAdmin={isAdmin}  setIsLoggedIn={setIsLoggedIn}/>
      <main className="main-content">{children}</main>
      <Footer />
    </div>
  );
}

export default Layout;
