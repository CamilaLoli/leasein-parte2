(() => {
    const form = document.getElementById('lsn-form');
    const campos = { nombre: form.nombre, email: form.email, mensaje: form.mensaje };
    const ayuda = document.getElementById('lsn-ayuda');
    const estado = document.getElementById('lsn-estado');
    const boton = form.querySelector('button[type="submit"]');
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function validar() {
        const errores = {};
        if (!campos.nombre.value.trim()) errores.nombre = 'Ingresa tu nombre.';
        if (!formatoEmail.test(campos.email.value.trim())) errores.email = 'Ingresa un email válido, por ejemplo nombre@empresa.com.';
        if (!campos.mensaje.value.trim()) errores.mensaje = 'Escribe tu mensaje.';
        return errores;
    }

    function pintarCampo(nombre, error) {
        const input = campos[nombre];
        input.classList.toggle('lsn-invalido', Boolean(error));
        input.setAttribute('aria-invalid', String(Boolean(error)));
        document.getElementById(`lsn-error-${nombre}`).textContent = error || '';
    }

    function mostrarErrores(errores) {
        Object.keys(campos).forEach(nombre => pintarCampo(nombre, errores[nombre]));
    }

    function mostrarEstado(texto, tipo) {
        estado.textContent = texto;
        estado.className = `lsn-estado lsn-estado--${tipo}`;
    }

    campos.mensaje.addEventListener('input', () => { ayuda.hidden = campos.mensaje.value.length === 0; });
    campos.mensaje.addEventListener('blur', () => { ayuda.hidden = true; });

    Object.entries(campos).forEach(([nombre, input]) => {
        input.addEventListener('input', () => {
            if (input.classList.contains('lsn-invalido')) pintarCampo(nombre, validar()[nombre]);
        });
    });

    form.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const errores = validar();
        mostrarErrores(errores);
        if (Object.keys(errores).length) {
            mostrarEstado('Revisa los campos marcados en rojo.', 'error');
            return;
        }

        boton.disabled = true;
        mostrarEstado('Enviando…', 'info');
        try {
            const res = await fetch('guardar.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nombre: campos.nombre.value.trim(),
                    email: campos.email.value.trim(),
                    mensaje: campos.mensaje.value.trim(),
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                if (data.errores) mostrarErrores(data.errores);
                throw new Error(data.mensaje || 'Revisa los campos marcados en rojo.');
            }
            form.reset();
            mostrarErrores({});
            mostrarEstado('Gracias por contactarnos', 'ok');
        } catch (error) {
            mostrarEstado(error.message || 'No pudimos enviar tu mensaje. Intenta de nuevo.', 'error');
        } finally {
            boton.disabled = false;
        }
    });
})();