window.BYR = window.BYR || {};

BYR.Wompi = (() => {
    // URL base del backend. Ajusta si el servidor corre en otro puerto.
    const API_BASE = 'http://localhost:8081';

    // Llave pública de Wompi (puede estar en el frontend; NO uses la privada aquí).
    const WOMPI_PUBLIC_KEY = 'pub_test_xDLnaZ1QCv4tO2tr0TxY7jzcbLy8P56Y';

    /**
     * Llama al backend para crear un link de pago en Wompi.
     * La llave privada se mantiene en el servidor y nunca llega al navegador.
     *
     * @param {object} opciones
     * @param {string} opciones.nombre        Nombre del link (ej. "Pedido BYR #ord_001")
     * @param {string} [opciones.descripcion] Descripción visible en el checkout
     * @param {number} opciones.totalCentavos Monto total en centavos (ej. 5000000 = $50.000 COP)
     * @param {string} [opciones.sku]         Identificador interno del pedido (máx. 36 chars)
     * @returns {Promise<{linkId: string, checkoutUrl: string}>}
     */
    const crearLinkDePago = async ({ nombre, descripcion, totalCentavos, sku }) => {
        if (!nombre || typeof nombre !== 'string') {
            throw new Error('El nombre del link de pago es obligatorio.');
        }
        if (!Number.isInteger(totalCentavos) || totalCentavos < 150000) {
            throw new Error('El monto mínimo para pagar con Wompi es $1.500 COP. Agrega más productos al carrito.');
        }

        // Wompi producción bloquea (403 CloudFront WAF) redirect URLs con IPs privadas.
        // En localhost o file:// no enviamos redirectUrl; el cliente usa el botón "Verificar pago".
        const isLocalhost = ['localhost', '127.0.0.1', ''].includes(window.location.hostname) ||
                            window.location.protocol === 'file:';
        const redirectUrl = isLocalhost ? null : (window.location.origin + window.location.pathname);

        const body = {
            name: nombre,
            description: descripcion || 'Pago de productos BYR',
            amountInCents: totalCentavos,
            sku: sku ? String(sku).substring(0, 36) : null,
            ...(redirectUrl && { redirectUrl })
        };

        const response = await fetch(`${API_BASE}/api/pagos/wompi/link`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            // El backend devuelve { error: "..." }; algunos clientes usan { message: "..." }
            throw new Error(err.error || err.message || `Error ${response.status} al crear el link de pago en Wompi.`);
        }

        return response.json();
    };

    /**
     * Obtiene la URL del checkout de Wompi para el pedido dado.
     * No abre ninguna ventana; eso lo maneja el llamador de forma síncrona
     * ANTES del await para evitar el bloqueo de popups del navegador.
     *
     * @param {string} ordenId  ID del pedido (ej. "ord_abc123")
     * @param {number} total    Total del pedido en COP (pesos, no centavos)
     * @returns {Promise<string>} URL del checkout de Wompi
     */
    const obtenerCheckoutUrl = async (ordenId, total) => {
        const totalCentavos = Math.round(total * 100);

        if (totalCentavos < 150000) {
            throw new Error('El monto mínimo para pagar con Wompi es $1.500 COP. Agrega más productos al carrito.');
        }

        const { linkId, checkoutUrl } = await crearLinkDePago({
            nombre: `Pedido BYR ${ordenId}`,
            descripcion: 'Compra en tienda BYR',
            totalCentavos,
            sku: ordenId
        });

        return { checkoutUrl, linkId };
    };

    /**
     * Abre el Widget de pago de Wompi directamente en la página (sin popup ni redirección).
     * La firma de integridad se genera en el backend para no exponer el secreto al cliente.
     *
     * @param {string}   orderId    ID del pedido (referencia única)
     * @param {number}   total      Total en COP (pesos, no centavos)
     * @param {Function} onSuccess  callback(transaction) cuando el pago es APPROVED
     * @param {Function} onDeclined callback(transaction) cuando el pago es rechazado/error
     * @param {Function} onClosed   callback()            cuando el usuario cierra el widget sin iniciar pago
     * @param {Function} onPending  callback(transaction) cuando la transacción quedó en PENDING
     */
    const abrirWidget = async (orderId, total, onSuccess, onDeclined, onClosed, onPending) => {
        const totalCentavos = Math.round(total * 100);

        console.log('[Wompi] abrirWidget llamado:', { orderId, total, totalCentavos });

        if (totalCentavos < 150000) {
            throw new Error('El monto mínimo para pagar con Wompi es $1.500 COP. Agrega más productos al carrito.');
        }

        if (typeof WidgetCheckout === 'undefined') {
            throw new Error('El script de Wompi no cargó. Verifica tu conexión a internet y recarga la página.');
        }

        console.log('[Wompi] Obteniendo firma del backend…');

        // Obtener firma de integridad del backend (el secreto nunca llega al frontend)
        const sigResponse = await fetch(`${API_BASE}/api/pagos/wompi/firma`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ referencia: orderId, monto: totalCentavos, moneda: 'COP' })
        });

        if (!sigResponse.ok) {
            const errBody = await sigResponse.text().catch(() => '');
            console.error('[Wompi] Error en /firma:', sigResponse.status, errBody);
            throw new Error(`Error ${sigResponse.status} al generar firma de integridad.`);
        }

        const { firma } = await sigResponse.json();
        console.log('[Wompi] Firma recibida, abriendo widget…', { referencia: orderId, totalCentavos, firma });

        // WidgetCheckout puede lanzar strings (no Error) cuando falla validación de params.
        // Los convertimos a Error para que el catch externo los muestre correctamente.
        let checkout;
        try {
            checkout = new WidgetCheckout({
                currency: 'COP',
                amountInCents: totalCentavos,
                reference: orderId,
                publicKey: WOMPI_PUBLIC_KEY,
                signature: { integrity: firma }
            });
        } catch (initErr) {
            const msg = (initErr instanceof Error) ? initErr.message : String(initErr);
            console.error('[Wompi] Error al crear WidgetCheckout:', msg);
            throw new Error(msg);
        }

        console.log('[Wompi] checkout.open() llamado');
        checkout.open(function (result) {
            const transaction = result.transaction;

            if (!transaction) {
                // Usuario cerró el Widget sin iniciar ninguna transacción
                onClosed && onClosed();
            } else if (transaction.status === 'APPROVED') {
                onSuccess && onSuccess(transaction);
            } else if (transaction.status === 'PENDING') {
                // Transacción creada en Wompi pero aún no procesada;
                // el webhook llegará cuando se resuelva → mantener SSE activo
                onPending && onPending(transaction);
            } else {
                // DECLINED, VOIDED, ERROR
                onDeclined && onDeclined(transaction);
            }
        });
    };

    return { crearLinkDePago, obtenerCheckoutUrl, abrirWidget };
})();
