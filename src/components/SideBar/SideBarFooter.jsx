const SideBarFooter = ({ collapsed }) => {

    if (collapsed) return null;

    return (
        <div className="sidebar-footer">

            <strong>Khushi Event Creations</strong>


            <br />

            <small>© 2026 All Rights Reserved</small>

        </div>
    );
};

export default SideBarFooter;