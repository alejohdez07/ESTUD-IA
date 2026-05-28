/**
 * Sistema Dark Mode
 * Soporte de modo oscuro con almacenamiento de preferencia
 */

const DarkMode = (() => {
    const isDarkMode = localStorage.getItem('byr_darkmode') === 'true';
    
    // Inicializar modo al cargar
    if (isDarkMode) {
        document.documentElement.classList.add('dark-mode');
    }

    const toggleDarkMode = () => {
        const isDark = document.documentElement.classList.toggle('dark-mode');
        localStorage.setItem('byr_darkmode', isDark);
        return isDark;
    };

    const setDarkMode = (enabled) => {
        const isDark = enabled ? document.documentElement.classList.add('dark-mode') : 
                               document.documentElement.classList.remove('dark-mode');
        localStorage.setItem('byr_darkmode', enabled);
    };

    const isDark = () => document.documentElement.classList.contains('dark-mode');

    return {
        toggle: toggleDarkMode,
        set: setDarkMode,
        isDark
    };
})();
