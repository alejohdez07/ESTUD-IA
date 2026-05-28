/**
 * Sistema de Paginación
 * Maneja paginación reutilizable para tablas y listas
 */

const Pagination = (() => {
    /**
     * Pagina un array de elementos
     */
    const paginate = (items, pageNumber = 1, pageSize = 20) => {
        const total = items.length;
        const pages = Math.ceil(total / pageSize);
        
        // Validar página
        pageNumber = Math.max(1, Math.min(pageNumber, pages || 1));
        
        const start = (pageNumber - 1) * pageSize;
        const end = start + pageSize;
        const data = items.slice(start, end);

        return {
            data,
            current: pageNumber,
            total: pages,
            pageSize,
            totalItems: total,
            hasNext: pageNumber < pages,
            hasPrev: pageNumber > 1,
            startIndex: start + 1,
            endIndex: Math.min(end, total)
        };
    };

    /**
     * Genera links de paginación
     */
    const getPageLinks = (currentPage, totalPages, maxVisible = 5) => {
        const links = [];
        
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        
        // Ajustar si estamos cerca del inicio
        if (endPage - startPage + 1 < maxVisible) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            links.push({
                number: i,
                isActive: i === currentPage
            });
        }

        return {
            links,
            showFirst: startPage > 1,
            showLast: endPage < totalPages,
            first: 1,
            last: totalPages
        };
    };

    /**
     * Crea HTML para controles de paginación
     */
    const renderPaginationControls = (pagination, onPageChange) => {
        const { current, total, hasNext, hasPrev } = pagination;
        
        let html = '<nav aria-label="Paginación"><ul class="pagination">';
        
        // Botón anterior
        if (hasPrev) {
            html += `<li class="page-item"><a class="page-link" href="#" onclick="event.preventDefault(); ${onPageChange}(${current - 1})">Anterior</a></li>`;
        } else {
            html += '<li class="page-item disabled"><span class="page-link">Anterior</span></li>';
        }

        // Números de página
        const pageLinks = getPageLinks(current, total);
        
        if (pageLinks.showFirst) {
            html += `<li class="page-item"><a class="page-link" href="#" onclick="event.preventDefault(); ${onPageChange}(1)">1</a></li>`;
            html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
        }

        pageLinks.links.forEach(link => {
            if (link.isActive) {
                html += `<li class="page-item active"><span class="page-link">${link.number}</span></li>`;
            } else {
                html += `<li class="page-item"><a class="page-link" href="#" onclick="event.preventDefault(); ${onPageChange}(${link.number})">${link.number}</a></li>`;
            }
        });

        if (pageLinks.showLast) {
            html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            html += `<li class="page-item"><a class="page-link" href="#" onclick="event.preventDefault(); ${onPageChange}(${total})">${total}</a></li>`;
        }

        // Botón siguiente
        if (hasNext) {
            html += `<li class="page-item"><a class="page-link" href="#" onclick="event.preventDefault(); ${onPageChange}(${current + 1})">Siguiente</a></li>`;
        } else {
            html += '<li class="page-item disabled"><span class="page-link">Siguiente</span></li>';
        }

        html += '</ul></nav>';
        return html;
    };

    /**
     * Información de paginación legible
     */
    const getPageInfo = (pagination) => {
        const { current, total, startIndex, endIndex, totalItems } = pagination;
        return `Mostrando ${startIndex}-${endIndex} de ${totalItems} (Página ${current}/${total})`;
    };

    /**
     * Guarda preferencia de items por página
     */
    const setPageSize = (key, pageSize) => {
        localStorage.setItem(`paging_${key}`, pageSize);
    };

    /**
     * Obtiene tamaño de página guardado
     */
    const getPageSize = (key, defaultSize = 20) => {
        return parseInt(localStorage.getItem(`paging_${key}`)) || defaultSize;
    };

    return {
        paginate,
        getPageLinks,
        renderPaginationControls,
        getPageInfo,
        setPageSize,
        getPageSize
    };
})();
