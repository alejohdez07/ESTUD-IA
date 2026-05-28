/**
 * Sistema de Validación de Entrada
 * Valida emails, teléfonos, contraseñas, etc.
 */

const Validators = (() => {
    // Patrones regex
    const patterns = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^[\d+\-().\s]{7,}$/, // Flexible para diferentes formatos
        password: /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,}$/, // 8+ chars, mayús, número, special
        url: /^https?:\/\/.+\..+/,
        creditCard: /^\d{13,19}$/, // 13-19 dígitos
        zipCode: /^\d{4,10}$/, // 4-10 dígitos
        alphanumeric: /^[a-zA-Z0-9]+$/,
        noSpecialChars: /^[a-zA-Z0-9\s\-.,áéíóúñ]+$/i // Permite español
    };

    /**
     * Valida email
     */
    const isValidEmail = (email) => {
        return patterns.email.test(email);
    };

    /**
     * Valida teléfono
     */
    const isValidPhone = (phone) => {
        const cleaned = phone.replace(/\D/g, '');
        return cleaned.length >= 7 && cleaned.length <= 15;
    };

    /**
     * Valida contraseña
     * - Mínimo 8 caracteres
     * - Al menos 1 mayúscula
     * - Al menos 1 número
     * - Al menos 1 carácter especial
     */
    const isValidPassword = (password) => {
        if (password.length < 8) return false;
        if (!/[A-Z]/.test(password)) return false;
        if (!/[0-9]/.test(password)) return false;
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return false;
        return true;
    };

    /**
     * Valida URL
     */
    const isValidURL = (url) => {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    };

    /**
     * Valida tarjeta de crédito (Luhn algorithm)
     */
    const isValidCreditCard = (cardNumber) => {
        const cleaned = cardNumber.replace(/\D/g, '');
        if (!patterns.creditCard.test(cleaned)) return false;

        let sum = 0;
        for (let i = 0; i < cleaned.length; i++) {
            let digit = parseInt(cleaned[cleaned.length - 1 - i]);
            if (i % 2 === 1) {
                digit *= 2;
                if (digit > 9) digit -= 9;
            }
            sum += digit;
        }
        return sum % 10 === 0;
    };

    /**
     * Valida nombre de usuario
     */
    const isValidUsername = (username) => {
        return username.length >= 3 && 
               username.length <= 20 && 
               /^[a-zA-Z0-9_.-]+$/.test(username);
    };

    /**
     * Valida nombre completo
     */
    const isValidFullName = (name) => {
        return name.length >= 3 && 
               name.length <= 100 && 
               patterns.noSpecialChars.test(name);
    };

    /**
     * Valida código postal
     */
    const isValidZipCode = (zipCode) => {
        return patterns.zipCode.test(zipCode);
    };

    /**
     * Valida dirección
     */
    const isValidAddress = (address) => {
        return address.length >= 5 && 
               address.length <= 150 && 
               patterns.noSpecialChars.test(address);
    };

    /**
     * Valida número entero
     */
    const isValidInteger = (value) => {
        return Number.isInteger(parseInt(value));
    };

    /**
     * Valida número decimal
     */
    const isValidDecimal = (value, decimals = 2) => {
        const num = parseFloat(value);
        return !isNaN(num) && num.toString().split('.')[1]?.length <= decimals;
    };

    /**
     * Valida rango de números
     */
    const isInRange = (value, min, max) => {
        const num = parseFloat(value);
        return !isNaN(num) && num >= min && num <= max;
    };

    /**
     * Valida que no esté vacío
     */
    const isNotEmpty = (value) => {
        return value !== '' && value !== null && value !== undefined && 
               (typeof value !== 'string' || value.trim().length > 0);
    };

    /**
     * Valida longitud de string
     */
    const isValidLength = (value, min, max) => {
        return value.length >= min && value.length <= max;
    };

    /**
     * Valida fecha (YYYY-MM-DD)
     */
    const isValidDate = (dateString) => {
        const regex = /^\d{4}-\d{2}-\d{2}$/;
        if (!regex.test(dateString)) return false;
        
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date);
    };

    /**
     * Obtiene mensaje de error personalizado
     */
    const getErrorMessage = (field, validationType) => {
        const messages = {
            email: 'Ingrese un email válido',
            phone: 'Ingrese un teléfono válido (7-15 dígitos)',
            password: 'Contraseña debe tener 8+ caracteres, mayúscula, número y símbolo',
            username: 'Username debe tener 3-20 caracteres, solo letras, números, .","-',
            fullname: 'Nombre debe tener 3-100 caracteres',
            address: 'Dirección debe tener 5-150 caracteres',
            zipcode: 'Código postal inválido',
            integer: 'Debe ser un número entero',
            decimal: 'Formato decimal inválido',
            required: 'Este campo es requerido',
            date: 'Ingrese una fecha válida (YYYY-MM-DD)',
            creditcard: 'Número de tarjeta inválido'
        };
        
        return messages[validationType] || `${field} inválido`;
    };

    return {
        isValidEmail,
        isValidPhone,
        isValidPassword,
        isValidURL,
        isValidCreditCard,
        isValidUsername,
        isValidFullName,
        isValidZipCode,
        isValidAddress,
        isValidInteger,
        isValidDecimal,
        isInRange,
        isNotEmpty,
        isValidLength,
        isValidDate,
        getErrorMessage
    };
})();
