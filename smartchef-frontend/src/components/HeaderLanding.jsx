import React from 'react';
import { Link } from 'react-router-dom';
import smartChefLogo from '../assets/SmartChefLogo.png';
import '../styles/Header.css';

const HeaderLanding = () => {
    return (
        <header className="main-header landing-header">
            {/* Solo el logo */}
            <Link to="/">
                <img src={smartChefLogo} alt="SmartChef Logo" className="header-logo" />
            </Link>
        </header>
    );
};

export default HeaderLanding;