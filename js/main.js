/* ==========================================================================
   Vacday — Interacciones del sitio
   JavaScript sin dependencias. Se carga con `defer` y respeta la CSP:
   no usa estilos ni scripts inline ni inserción de HTML dinámico.
   ========================================================================== */
(() => {
    'use strict';

    const CONTACT_EMAIL = 'gestionestudiantil@unahur.edu.ar';
    const doc = document;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Marca que JS está disponible para mejoras progresivas de CSS */
    doc.documentElement.classList.add('js');

    const normalizeText = (value) => String(value)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

    /* ----------------------------------------------------------------------
       Header: sombra al hacer scroll, menú móvil accesible y año del footer
       ---------------------------------------------------------------------- */
    const initHeader = () => {
        const header = doc.querySelector('[data-header]');
        const toggle = doc.querySelector('[data-nav-toggle]');
        const nav = doc.querySelector('[data-nav]');

        // En la página 404, el salto debe apuntar a la URL actual, no a la URL base.
        const skipLink = doc.querySelector('.page-404 .skip-link');
        if (skipLink) {
            skipLink.href = new URL('#contenido', window.location.href).href;
        }

        if (header) {
            let ticking = false;
            const updateHeader = () => {
                header.classList.toggle('is-scrolled', window.scrollY > 8);
                ticking = false;
            };
            const onScroll = () => {
                if (!ticking) {
                    window.requestAnimationFrame(updateHeader);
                    ticking = true;
                }
            };
            updateHeader();
            window.addEventListener('scroll', onScroll, { passive: true });
        }

        if (toggle && nav) {
            const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

            const setOpen = (open, moveFocus) => {
                toggle.setAttribute('aria-expanded', String(open));
                toggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
                nav.classList.toggle('is-open', open);
                if (open && moveFocus) {
                    const firstLink = nav.querySelector('a[href]');
                    if (firstLink) {
                        firstLink.focus();
                    }
                }
            };

            const focusableInHeader = () => {
                const items = [toggle, ...nav.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
                return items.filter((el) => !el.hidden && el.getClientRects().length > 0);
            };

            toggle.addEventListener('click', () => {
                const open = !isOpen();
                setOpen(open, open);
            });

            nav.addEventListener('click', (event) => {
                if (event.target.closest('a')) {
                    setOpen(false);
                }
            });

            doc.addEventListener('keydown', (event) => {
                if (!isOpen()) {
                    return;
                }
                if (event.key === 'Escape') {
                    setOpen(false);
                    toggle.focus();
                    return;
                }
                if (event.key === 'Tab') {
                    const focusables = focusableInHeader();
                    if (!focusables.length) {
                        return;
                    }
                    const first = focusables[0];
                    const last = focusables[focusables.length - 1];
                    if (event.shiftKey && doc.activeElement === first) {
                        event.preventDefault();
                        last.focus();
                    } else if (!event.shiftKey && doc.activeElement === last) {
                        event.preventDefault();
                        first.focus();
                    } else if (header && !header.contains(doc.activeElement)) {
                        event.preventDefault();
                        first.focus();
                    }
                }
            });

            doc.addEventListener('click', (event) => {
                if (isOpen() && !nav.contains(event.target) && !toggle.contains(event.target)) {
                    setOpen(false);
                }
            });

            const desktopQuery = window.matchMedia('(min-width: 901px)');
            if (typeof desktopQuery.addEventListener === 'function') {
                desktopQuery.addEventListener('change', (event) => {
                    if (event.matches) {
                        setOpen(false);
                    }
                });
            }
            header?.setAttribute('data-nav-ready', '');
        }

        doc.querySelectorAll('[data-year]').forEach((el) => {
            el.textContent = String(new Date().getFullYear());
        });
    };

    /* ----------------------------------------------------------------------
       Animaciones de aparición al hacer scroll
       ---------------------------------------------------------------------- */
    const initReveal = () => {
        const items = Array.from(doc.querySelectorAll('[data-reveal]'));
        if (!items.length) {
            return;
        }

        if (!('IntersectionObserver' in window) || prefersReducedMotion) {
            items.forEach((item) => item.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });

        items.forEach((item) => observer.observe(item));
    };

    /* ----------------------------------------------------------------------
       Botón "volver arriba"
       ---------------------------------------------------------------------- */
    const initToTop = () => {
        const button = doc.querySelector('[data-to-top]');
        if (!button) {
            return;
        }

        const update = () => {
            button.classList.toggle('is-visible', window.scrollY > 600);
        };

        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    update();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });

        update();

        button.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    };

    /* ----------------------------------------------------------------------
       Contenido incrustado bajo demanda (mapa de Google y video de YouTube)
       Solo se crea el iframe cuando la persona lo pide, con URL validada,
       sandbox y sin cookies hasta ese momento.
       ---------------------------------------------------------------------- */
    const initEmbeds = () => {
        const buttons = doc.querySelectorAll('[data-embed]');

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                const type = button.dataset.embed;
                let src = '';
                let allow = '';
                let sandbox = '';

                if (type === 'youtube') {
                    const id = button.dataset.videoId || '';
                    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) {
                        return;
                    }
                    src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
                    allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
                    sandbox = 'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox';
                } else if (type === 'map') {
                    const raw = button.dataset.embedSrc || '';
                    let url;
                    try {
                        url = new URL(raw, window.location.origin);
                    } catch (error) {
                        return;
                    }
                    if (url.protocol !== 'https:' || url.origin !== 'https://www.google.com' || !url.pathname.startsWith('/maps/embed')) {
                        return;
                    }
                    src = url.toString();
                    allow = 'fullscreen';
                    sandbox = 'allow-scripts allow-same-origin allow-popups allow-forms allow-presentation';
                } else {
                    return;
                }

                const iframe = doc.createElement('iframe');
                iframe.className = 'embed-frame';
                iframe.src = src;
                iframe.title = button.dataset.embedTitle || 'Contenido incrustado';
                iframe.loading = 'lazy';
                iframe.referrerPolicy = 'strict-origin-when-cross-origin';
                iframe.allow = allow;
                iframe.setAttribute('sandbox', sandbox);
                iframe.setAttribute('allowfullscreen', '');
                iframe.setAttribute('tabindex', '0');

                const wrapper = button.closest('[data-embed-wrapper]') || button.parentElement;
                if (wrapper) {
                    wrapper.replaceChildren(iframe);
                    iframe.focus({ preventScroll: true });
                }
            });
        });
    };

    /* ----------------------------------------------------------------------
       Destinos: filtros por tipo y búsqueda sin acentos
       ---------------------------------------------------------------------- */
    const initDestinos = () => {
        const cards = Array.from(doc.querySelectorAll('.dest-card[data-tipo]'));
        const groups = Array.from(doc.querySelectorAll('[data-group]'));
        const filterButtons = Array.from(doc.querySelectorAll('[data-filter]'));
        const searchInput = doc.querySelector('[data-dest-search]');
        const statusEl = doc.querySelector('[data-dest-status]');
        const emptyEl = doc.querySelector('[data-empty]');
        const clearButtons = doc.querySelectorAll('[data-clear-filters]');

        if (!cards.length || !filterButtons.length) {
            return;
        }

        const index = cards.map((card) => {
            const parts = [
                card.dataset.destino || '',
                ...['.dest-card__title', '.dest-card__subtitle', '.dest-card__loc', '.dest-card__desc', '.dest-card__details']
                    .map((selector) => {
                        const node = card.querySelector(selector);
                        return node ? node.textContent : '';
                    })
            ];
            return {
                el: card,
                tipo: card.dataset.tipo,
                haystack: normalizeText(parts.join(' '))
            };
        });

        let activeFilter = 'all';

        const applyFilters = () => {
            const query = searchInput ? normalizeText(searchInput.value) : '';
            let visible = 0;

            index.forEach(({ el, tipo, haystack }) => {
                const matchesType = activeFilter === 'all' || tipo === activeFilter;
                const matchesQuery = !query || haystack.includes(query);
                const show = matchesType && matchesQuery;
                el.hidden = !show;
                if (show) {
                    visible += 1;
                }
            });

            groups.forEach((group) => {
                const hasVisible = index.some(({ el, tipo }) => tipo === group.dataset.group && !el.hidden);
                group.hidden = !hasVisible;
            });

            if (emptyEl) {
                emptyEl.hidden = visible !== 0;
            }

            if (statusEl) {
                if (visible === cards.length && activeFilter === 'all' && !query) {
                    statusEl.textContent = `Mostrando los ${cards.length} destinos disponibles.`;
                } else if (visible === 0) {
                    statusEl.textContent = 'No se encontraron destinos con los filtros seleccionados.';
                } else {
                    statusEl.textContent = `Mostrando ${visible} de ${cards.length} destinos.`;
                }
            }
        };

        const setActiveFilter = (value) => {
            activeFilter = value;
            filterButtons.forEach((btn) => {
                btn.setAttribute('aria-pressed', String(btn.dataset.filter === value));
            });
        };

        filterButtons.forEach((button) => {
            button.addEventListener('click', () => {
                setActiveFilter(button.dataset.filter || 'all');
                applyFilters();
            });
        });

        if (searchInput) {
            searchInput.addEventListener('input', applyFilters);
        }

        clearButtons.forEach((button) => {
            button.addEventListener('click', () => {
                setActiveFilter('all');
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                }
                applyFilters();
            });
        });

        applyFilters();
    };

    /* ----------------------------------------------------------------------
       Formulario de contacto:
       validación accesible en el navegador + preparación de consulta por correo.
       No se envía ni almacena información en el sitio.
       ---------------------------------------------------------------------- */
    const initContactForm = () => {
        const form = doc.querySelector('[data-contact-form]');
        if (!form) {
            return;
        }

        const fallback = doc.querySelector('[data-contact-fallback]');
        const submitButton = form.querySelector('button[type="submit"]');
        const resultPanel = doc.querySelector('[data-form-result]');
        const summaryEl = doc.querySelector('[data-result-summary]');
        const mailtoLink = doc.querySelector('[data-result-mailto]');
        const copyBtn = doc.querySelector('[data-copy-summary]');
        const editBtn = doc.querySelector('[data-edit-form]');
        const copyStatus = doc.querySelector('[data-copy-status]');
        const counter = doc.querySelector('[data-char-count]');
        const dateInput = form.querySelector('#fecha');
        const destinoInput = form.querySelector('#destino');
        const destinoHint = doc.querySelector('[data-destino-hint]');
        const viajerosSelect = form.querySelector('#viajeros');
        const honeypot = form.querySelector('#website');

        if (!fallback || !submitButton || !resultPanel || !summaryEl || !mailtoLink) {
            return;
        }

        const fields = {
            nombre: form.querySelector('#nombre'),
            email: form.querySelector('#email'),
            telefono: form.querySelector('#telefono'),
            fecha: form.querySelector('#fecha'),
            comentarios: form.querySelector('#comentarios'),
            consentimiento: form.querySelector('#consentimiento')
        };

        /* El formulario solo se habilita con la validación y el resumen de JavaScript. */
        form.noValidate = true;

        /* Fecha mínima: hoy (hora local) */
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const todayISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
        if (dateInput) {
            dateInput.min = todayISO;
        }

        /* Precarga de destino desde enlaces del catálogo: contactos.html?destino=Italia */
        if (destinoInput) {
            const params = new URLSearchParams(window.location.search);
            const requested = (params.get('destino') || '').trim();
            if (requested) {
                const clean = requested.replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 80).trim();
                if (clean) {
                    const options = Array.from(doc.querySelectorAll('#paises option')).map((option) => option.value);
                    const match = options.find((option) => normalizeText(option) === normalizeText(clean));
                    destinoInput.value = match || clean;
                    if (destinoHint) {
                        destinoHint.textContent = `Destino precargado desde el catálogo${match ? `: ${match}` : ''}. Podés cambiarlo si querés.`;
                        destinoHint.hidden = false;
                    }
                }
            }
        }

        /* Contador de caracteres de comentarios */
        const updateCounter = () => {
            if (counter && fields.comentarios) {
                counter.textContent = `${fields.comentarios.value.length} / 1000 caracteres`;
            }
        };
        if (fields.comentarios) {
            fields.comentarios.addEventListener('input', updateCounter);
            updateCounter();
        }

        const setError = (key, message) => {
            const field = fields[key];
            const errorEl = form.querySelector(`[data-error-for="${key}"]`);
            if (errorEl) {
                errorEl.textContent = message;
                errorEl.hidden = !message;
            }
            if (field) {
                if (message) {
                    field.setAttribute('aria-invalid', 'true');
                } else {
                    field.removeAttribute('aria-invalid');
                }
            }
        };

        const clearErrors = () => {
            Object.keys(fields).forEach((key) => setError(key, ''));
        };

        const validate = () => {
            const errors = [];
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
            const phonePattern = /^\+?[\d\s().-]{6,25}$/;

            const nombre = fields.nombre ? fields.nombre.value.trim() : '';
            const email = fields.email ? fields.email.value.trim() : '';
            const telefono = fields.telefono ? fields.telefono.value.trim() : '';
            const fecha = fields.fecha ? fields.fecha.value : '';
            const comentarios = fields.comentarios ? fields.comentarios.value.trim() : '';
            const consent = fields.consentimiento ? fields.consentimiento.checked : false;

            if (nombre.length < 2) {
                errors.push(['nombre', 'Ingresá tu nombre (mínimo 2 caracteres).']);
            } else if (nombre.length > 80) {
                errors.push(['nombre', 'El nombre no puede superar los 80 caracteres.']);
            }

            if (!email) {
                errors.push(['email', 'Ingresá tu correo electrónico.']);
            } else if (email.length > 120 || !emailPattern.test(email)) {
                errors.push(['email', 'Ingresá un correo válido, por ejemplo: nombre@correo.com.']);
            }

            if (telefono) {
                const digits = telefono.replace(/\D/g, '');
                if (!phonePattern.test(telefono) || digits.length < 6 || telefono.length > 25) {
                    errors.push(['telefono', 'Ingresá un teléfono válido o dejá el campo vacío.']);
                }
            }

            if (fecha && fecha < todayISO) {
                errors.push(['fecha', 'La fecha estimada no puede ser anterior a hoy.']);
            }

            if (comentarios.length > 1000) {
                errors.push(['comentarios', 'Los comentarios no pueden superar los 1000 caracteres.']);
            }

            if (!consent) {
                errors.push(['consentimiento', 'Necesitamos tu autorización para usar tus datos en esta consulta.']);
            }

            clearErrors();
            errors.forEach(([key, message]) => setError(key, message));

            return {
                errors,
                data: {
                    nombre,
                    email,
                    telefono,
                    destino: destinoInput ? destinoInput.value.trim() : '',
                    fecha,
                    viajeros: viajerosSelect ? viajerosSelect.value : '',
                    tipoViaje: (form.querySelector('input[name="tipoViaje"]:checked') || {}).value || '',
                    intereses: Array.from(form.querySelectorAll('input[name="intereses"]:checked')).map((input) => input.value),
                    comentarios
                }
            };
        };

        const formatDate = (iso) => {
            if (!iso) {
                return '';
            }
            const [year, month, day] = iso.split('-');
            return `${day}/${month}/${year}`;
        };

        const buildSummary = (data) => {
            const lines = [
                'Consulta de viaje — Vacday',
                '',
                `Nombre: ${data.nombre}`,
                `Correo: ${data.email}`
            ];
            if (data.telefono) {
                lines.push(`Teléfono: ${data.telefono}`);
            }
            lines.push(`Destino de interés: ${data.destino || 'A definir / asesoramiento'}`);
            lines.push(`Fecha estimada: ${data.fecha ? formatDate(data.fecha) : 'Flexible'}`);
            lines.push(`Cantidad de viajeros: ${data.viajeros || 'No especificada'}`);
            lines.push(`Tipo de viaje: ${data.tipoViaje || 'No especificado'}`);
            lines.push(`Intereses: ${data.intereses.length ? data.intereses.join(', ') : 'No especificados'}`);
            if (data.comentarios) {
                lines.push('', 'Comentarios:', data.comentarios);
            }
            return lines.join('\n');
        };

        let currentSummary = '';

        /* Limpiar el error de un campo apenas la persona empieza a corregirlo */
        Object.keys(fields).forEach((key) => {
            const field = fields[key];
            if (!field) {
                return;
            }
            const eventName = field.type === 'checkbox' ? 'change' : 'input';
            field.addEventListener(eventName, () => {
                if (field.getAttribute('aria-invalid') === 'true') {
                    setError(key, '');
                }
            });
        });

        /* Si se modifica el formulario después de generar el resumen, ocultarlo para evitar datos desactualizados */
        form.addEventListener('input', () => {
            if (resultPanel && !resultPanel.hidden) {
                resultPanel.hidden = true;
            }
        });
        form.addEventListener('change', () => {
            if (resultPanel && !resultPanel.hidden) {
                resultPanel.hidden = true;
            }
        });

        form.addEventListener('submit', (event) => {
            event.preventDefault();

            if (copyStatus) {
                copyStatus.textContent = '';
            }

            /* Honeypot: si un robot completa el campo oculto, se descarta en silencio */
            if (honeypot && honeypot.value.trim() !== '') {
                return;
            }

            const { errors, data } = validate();

            if (errors.length) {
                if (resultPanel) {
                    resultPanel.hidden = true;
                }
                const firstField = fields[errors[0][0]];
                if (firstField) {
                    firstField.focus();
                }
                return;
            }

            currentSummary = buildSummary(data);
            const subject = `Consulta de viaje — ${data.destino || 'Vacday'}`;
            const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(currentSummary)}`;

            if (summaryEl) {
                summaryEl.textContent = currentSummary;
            }
            if (mailtoLink) {
                mailtoLink.href = mailtoHref;
            }
            if (resultPanel) {
                resultPanel.hidden = false;
                resultPanel.focus({ preventScroll: true });
                resultPanel.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
            }
        });

        const fallbackCopy = (text) => {
            const textarea = doc.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.className = 'hp-field';
            doc.body.appendChild(textarea);
            textarea.select();
            let copied = false;
            try {
                copied = doc.execCommand('copy');
            } catch (error) {
                copied = false;
            }
            textarea.remove();
            return copied;
        };

        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                if (!currentSummary) {
                    return;
                }
                let copied = false;
                try {
                    if (navigator.clipboard && window.isSecureContext) {
                        await navigator.clipboard.writeText(currentSummary);
                        copied = true;
                    }
                } catch (error) {
                    copied = false;
                }
                if (!copied) {
                    copied = fallbackCopy(currentSummary);
                }
                if (copyStatus) {
                    copyStatus.textContent = copied
                        ? 'Consulta copiada al portapapeles.'
                        : 'No pudimos copiar automáticamente. Seleccioná el texto del recuadro y copialo manualmente.';
                }
            });
        }

        if (editBtn) {
            editBtn.addEventListener('click', () => {
                if (resultPanel) {
                    resultPanel.hidden = true;
                }
                if (copyStatus) {
                    copyStatus.textContent = '';
                }
                if (fields.nombre) {
                    fields.nombre.focus();
                }
            });
        }

        submitButton.disabled = false;
        form.hidden = false;
        fallback.hidden = true;
    };

    /* ----------------------------------------------------------------------
       Impresión: abrir los desplegables para que el contenido salga completo
       ---------------------------------------------------------------------- */
    const initPrint = () => {
        const details = Array.from(doc.querySelectorAll('details'));
        if (!details.length) {
            return;
        }

        let opened = [];

        const openDetails = () => {
            if (opened.length) {
                return;
            }
            opened = details.filter((item) => !item.open);
            opened.forEach((item) => {
                item.open = true;
            });
        };

        const closeDetails = () => {
            opened.forEach((item) => {
                item.open = false;
            });
            opened = [];
        };

        window.addEventListener('beforeprint', openDetails);
        window.addEventListener('afterprint', closeDetails);

        const printQuery = window.matchMedia('print');
        if (typeof printQuery.addEventListener === 'function') {
            printQuery.addEventListener('change', (event) => {
                if (event.matches) {
                    openDetails();
                } else {
                    closeDetails();
                }
            });
        }
    };

    /* Inicialización segura: cada módulo se activa solo si su página lo requiere */
    initHeader();
    initReveal();
    initToTop();
    initEmbeds();
    initDestinos();
    initContactForm();
    initPrint();
})();
