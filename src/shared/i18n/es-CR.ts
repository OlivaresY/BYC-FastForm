export const esCR = {
  auth: {
    errors: {
      invalidCredentials:
        'Credenciales incorrectas. Verifica tu correo y contraseña.',
      networkError:
        'No pudimos conectarnos con el servidor. Verifica tu conexión a internet e inténtalo de nuevo.',
      rateLimited:
        'Demasiados intentos fallidos. Por favor, espera unos minutos antes de intentar de nuevo.',
      serviceError:
        'Ocurrió un error en el servicio. Por favor, inténtalo de nuevo.',
      signOutError:
        'No pudimos cerrar la sesión de forma segura. Por favor, inténtalo de nuevo.',
      unexpectedLoginError:
        'Ocurrió un error al iniciar sesión. Por favor, inténtalo de nuevo.',
    },
    login: {
      cardSubtitle: 'Ingresa tus credenciales para acceder a los formularios.',
      cardTitle: 'Bienvenido',
      dividerText: 'O CONTINUAR CON',
      emailLabel: 'Correo electrónico',
      emailPlaceholder: 'ejemplo@corimotors.com',
      externalProviderNotice:
        'El acceso con Google o Facebook no está habilitado. Inicia sesión con tu correo y contraseña.',
      footerCopyright: '©YOR. Todos los derechos reservados.',
      footerSecurity:
        'Conexión cifrada mediante HTTPS/TLS — Uso interno CoriMotors',
      forgotPassword: '¿Olvidaste tu contraseña?',
      forgotPasswordNotice:
        'Para restablecer tu contraseña, contacta al administrador del sistema.',
      hidePasswordA11y: 'Ocultar contraseña',
      logoSubtitle: 'Herramienta que Acelera Tus Ventas',
      passwordLabel: 'Contraseña',
      showPasswordA11y: 'Mostrar contraseña',
      submitButton: 'Iniciar Sesión',
    },
    maintenance: {
      body: 'Estamos realizando tareas de optimización en el sistema central. El acceso se encuentra temporalmente deshabilitado para garantizar la integridad de los datos. Por favor, intente ingresar nuevamente en unos minutos.',
      title: 'Sistema en Mantenimiento',
    },
  },
  common: {
    badges: {
      optional: 'Opcional',
    },
    buttons: {
      back: 'Atrás',
      continue: 'Continuar',
      discard: 'Descartar',
      next: 'Siguiente',
      optional: 'Opcional',
      saveData: 'Guardar Datos',
      saveDraft: 'Guardar Borrador',
    },
    catalogs: {
      currencies: {
        CRC: 'Colones (₡)',
        USD: 'Dólares ($)',
      },
      economicSectors: {
        agriculture: 'Agricultura y Ganadería',
        commerce: 'Comercio',
        construction: 'Construcción',
        industry: 'Industria y Manufactura',
        other: 'Otro',
        services: 'Servicios',
        technology: 'Tecnología y Telecomunicaciones',
        tourism: 'Turismo y Hospitalidad',
        transport: 'Transporte y Logística',
      },
    },
    placeholders: {
      select: 'Seleccionar...',
    },
  },
  creditWizard: {
    masterDraftSubmission: {
      authErrorMessage:
        'Tu sesión ha expirado o no es válida. Inicia sesión nuevamente.',
      errorMessage:
        'No pudimos procesar tu solicitud. Por favor, revisa tu conexión e inténtalo de nuevo.',
      errorTitle: 'Error de Envío',
      incompleteDraftErrorMessage:
        'Completa todos los pasos anteriores antes de enviar la solicitud.',
      successMessage:
        'El trámite ha sido guardado exitosamente y está pendiente de revisión por el Súper Administrador.',
      successTitle: '¡Trámite Enviado!',
      timeoutErrorMessage:
        'La solicitud tardó demasiado. Verifica tu conexión e intenta nuevamente.',
    },
    mockUserInitials: 'YO',
    step1PhysicalIdentity: {
      form: {
        nationalityOtherRequired: 'Por favor, especifique su nacionalidad.',
        singleSurnameWarning:
          'Titular extranjero: se registrará un único apellido.',
      },
    },
    step2LegalContact: {
      backButton: 'Atrás',
      description:
        'Ingresa la información legal, de contacto y financiera de la empresa para la evaluación y perfilado de crédito multi-banco.',
      errors: {
        commercialActivity: {
          accountingPhoneInvalid:
            'El formato del teléfono de contabilidad no es válido.',
          accountingPhoneRequired:
            'El teléfono de contabilidad es obligatorio.',
          constitutionDateFuture:
            'La fecha de constitución no puede ser una fecha futura.',
          constitutionDateInvalid:
            'La fecha de constitución debe tener un formato DD-MM-YYYY válido.',
          constitutionDateRequired: 'La fecha de constitución es obligatoria.',
          economicSectorOtherRequired:
            'Por favor, especifique el sector económico.',
          economicSectorRequired: 'El sector económico es obligatorio.',
          employeesCountPositive:
            'La cantidad de empleados debe ser mayor a 0.',
          employeesCountRequired: 'La cantidad de empleados es obligatoria.',
          mainActivityRequired: 'La actividad principal es obligatoria.',
        },
        commercialAddress: {
          cantonInvalid: 'El cantón no pertenece a la provincia seleccionada.',
          cantonRequired: 'El cantón es obligatorio.',
          districtInvalid: 'El distrito no pertenece al cantón seleccionado.',
          districtRequired: 'El distrito es obligatorio.',
          exactAddressRequired: 'La dirección exacta es obligatoria.',
          provinceRequired: 'La provincia es obligatoria.',
        },
        commercialReference: {
          companyReferenceMin:
            'El nombre de la empresa de referencia debe tener al menos 2 caracteres.',
          companyReferenceRequired:
            'El nombre de la empresa de referencia es obligatorio.',
          ibanAccountInvalid:
            'La cuenta IBAN debe tener 22 caracteres e iniciar con CR (ej. CR05015202001026284066). Verifique que los dígitos verificadores y de cuenta sean válidos.',
          ibanAccountRequired: 'La cuenta IBAN es obligatoria.',
          referencePhoneInvalid:
            'El formato del teléfono de referencia no es válido.',
          referencePhoneRequired: 'El teléfono de referencia es obligatorio.',
        },
        contactInfo: {
          cellPhoneInvalid: 'El formato del teléfono celular no es válido.',
          cellPhoneRequired: 'El teléfono celular es obligatorio.',
          emailInvalid: 'El formato del correo electrónico no es válido.',
          emailRequired: 'El correo electrónico es obligatorio.',
          officePhoneInvalid:
            'El formato del teléfono de oficina no es válido.',
          officePhoneRequired: 'El teléfono de oficina es obligatorio.',
        },
        financialStatements: {
          currencyInvalid: 'Seleccione una moneda válida (CRC o USD).',
          grossSalesPositive: 'Las ventas brutas deben ser mayores a 0.',
          grossSalesRequired: 'Las ventas brutas son obligatorias.',
          netProfitExceedsGross:
            'La utilidad neta no puede ser mayor a las ventas brutas.',
          netProfitPositive: 'La utilidad neta debe ser mayor a 0.',
          netProfitRequired: 'La utilidad neta es obligatoria.',
          otherIncomesMin: 'Otros ingresos no puede ser negativo.',
          otherIncomesRequired: 'Otros ingresos debe ser un valor numérico.',
        },
        submitFailed:
          'Ocurrió un error al procesar la solicitud. Intente nuevamente.',
      },
      form: {
        helpers: {
          constitutionDate:
            'Fecha oficial de constitución en formato DD-MM-YYYY.',
          otherIncomes:
            'Ingresos adicionales demostrables mediante estados financieros auditados o certificación CPA.',
        },
        labels: {
          accountingPhone: 'TELÉFONO DE CONTABILIDAD',
          canton: 'CANTÓN',
          cellPhone: 'TELÉFONO CELULAR',
          companyReference: 'REFERENCIA COMERCIAL / EMPRESA',
          constitutionDate: 'FECHA DE CONSTITUCIÓN',
          currency: 'MONEDA',
          district: 'DISTRITO',
          economicSector: 'SECTOR ECONÓMICO',
          economicSectorOther: 'ESPECIFIQUE EL SECTOR ECONÓMICO',
          email: 'CORREO ELECTRÓNICO',
          employeesCount: 'CANTIDAD DE EMPLEADOS',
          exactAddress: 'DIRECCIÓN EXACTA',
          grossSales: 'VENTAS BRUTAS',
          ibanAccount: 'CUENTA IBAN',
          mainActivity: 'ACTIVIDAD PRINCIPAL',
          netProfit: 'UTILIDAD NETA',
          officePhone: 'TEL. OFICINA',
          otherIncomes: 'OTROS INGRESOS',
          province: 'PROVINCIA',
          referencePhone: 'TELÉFONO DE REFERENCIA',
        },
        placeholders: {
          accountingPhone: '+506 2200-0000',
          canton: 'Seleccione cantón',
          cellPhone: '+506 8888-8888',
          companyReference: 'Ej: Corporación CoriMotors S.A.',
          constitutionDate: 'DD-MM-YYYY',
          currency: 'Seleccione moneda',
          district: 'Seleccione distrito',
          economicSector: 'Seleccione sector económico',
          economicSectorOther: 'Ingrese sector económico',
          email: 'contacto@empresa.cr',
          employeesCount: 'Ej: 25',
          exactAddress: 'Frente a parque, edificio corporativo, piso 3...',
          grossSales: '5000000',
          ibanAccount: 'CR05015202001026284066',
          mainActivity: 'Ej: Distribución de repuestos',
          netProfit: '3500000',
          officePhone: '+506 2200-0000',
          otherIncomes: '0',
          province: 'Seleccione provincia',
          referencePhone: '+506 2200-0000',
        },
        sections: {
          section1: '1. CONTACTO CORPORATIVO',
          section2: '2. DOMICILIO COMERCIAL',
          section3: '3. ACTIVIDAD COMERCIAL',
          section4: '4. ESTADOS FINANCIEROS',
          section5: '5. REFERENCIA COMERCIAL Y CUENTA',
        },
      },
      headerSubtitle:
        'Ingresa la información legal, de contacto y financiera de la empresa para la evaluación y perfilado de crédito multi-banco.',
      headerTitle: 'Persona Jurídica',
      submitButton: 'Siguiente',
      title: 'Contacto y Comercial',
    },
    step2PhysicalContact: {
      backButton: 'Atrás',
      description:
        'Ingresa la información de contacto, residencia y situación laboral/financiera del solicitante para el análisis de capacidad de pago.',
      errors: {
        commercialReference: {
          companyReferenceMin:
            'El nombre de la empresa de referencia debe tener al menos 2 caracteres.',
          companyReferenceRequired:
            'El nombre de la empresa de referencia es obligatorio.',
          ibanAccountInvalid:
            'La cuenta IBAN debe tener 22 caracteres e iniciar con CR (ej. CR05015202001026284066). Verifique que los dígitos verificadores y de cuenta sean válidos.',
          ibanAccountRequired: 'La cuenta IBAN es obligatoria.',
          referencePhoneInvalid:
            'El formato del teléfono de referencia no es válido.',
          referencePhoneRequired: 'El teléfono de referencia es obligatorio.',
        },
        contactInfo: {
          cellPhoneInvalid: 'El formato del teléfono celular no es válido.',
          cellPhoneRequired: 'El teléfono celular es obligatorio.',
          emailInvalid: 'El formato del correo electrónico no es válido.',
          emailRequired: 'El correo electrónico es obligatorio.',
          homePhoneInvalid: 'El formato del teléfono fijo no es válido.',
        },
        employmentData: {
          employerRequired: 'El nombre del patrono o empresa es obligatorio.',
          employmentStatusRequired: 'La situación laboral es obligatoria.',
          entryDateFuture: 'La fecha de ingreso no puede ser una fecha futura.',
          entryDateInvalid:
            'La fecha de ingreso debe tener un formato DD-MM-YYYY válido.',
          officePhoneInvalid:
            'El formato del teléfono de oficina no es válido.',
          officePhoneRequired: 'El teléfono de oficina es obligatorio.',
          professionRequired: 'La profesión u ocupación es obligatoria.',
        },
        financialCapacity: {
          currencyInvalid: 'Seleccione una moneda válida (CRC o USD).',
          grossIncomePositive: 'El ingreso bruto debe ser mayor a 0.',
          grossIncomeRequired: 'El ingreso bruto es obligatorio.',
          netIncomePositive: 'El ingreso neto debe ser mayor a 0.',
          netIncomeRequired: 'El ingreso neto es obligatorio.',
          otherIncomesMin: 'Otros ingresos no puede ser negativo.',
          otherIncomesRequired: 'Otros ingresos debe ser un valor numérico.',
        },
        residentialAddress: {
          cantonInvalid: 'El cantón no pertenece a la provincia seleccionada.',
          cantonRequired: 'El cantón es obligatorio.',
          districtInvalid: 'El distrito no pertenece al cantón seleccionado.',
          districtRequired: 'El distrito es obligatorio.',
          exactAddressRequired: 'La dirección exacta es obligatoria.',
          provinceRequired: 'La provincia es obligatoria.',
        },
        submitFailed:
          'Ocurrió un error al procesar la solicitud. Intente nuevamente.',
      },
      form: {
        helpers: {
          otherIncomes:
            'Ingresos demostrables con constancia salarial adicional o certificación de CPA.',
        },
        labels: {
          canton: 'CANTÓN',
          cellPhone: 'TELÉFONO CELULAR',
          companyReference: 'REFERENCIA LABORAL / EMPRESA',
          currency: 'MONEDA DE INGRESOS',
          district: 'DISTRITO',
          email: 'CORREO ELECTRÓNICO',
          employer: 'PATRONO / EMPRESA',
          employmentStatus: 'CONDICIÓN LABORAL',
          entryDate: 'FECHA DE INGRESO',
          exactAddress: 'DIRECCIÓN EXACTA',
          grossIncome: 'INGRESO BRUTO',
          homePhone: 'TELÉFONO HABITACIÓN',
          ibanAccount: 'CUENTA IBAN',
          netIncome: 'INGRESO NETO',
          officePhone: 'TEL. OFICINA',
          otherIncomes: 'OTROS INGRESOS MENSUALES',
          profession: 'PROFESIÓN U OFICIO',
          province: 'PROVINCIA',
          referencePhone: 'TELÉFONO DE REFERENCIA',
        },
        placeholders: {
          canton: 'Seleccione cantón',
          cellPhone: '+506 8888-8888',
          companyReference: 'Ej: Corporación CoriMotors S.A.',
          currency: 'Seleccione moneda',
          district: 'Seleccione distrito',
          email: 'ejemplo@correo.com',
          employer: 'Ej: Corporación CoriMotors S.A.',
          employmentStatus: 'Seleccione situación laboral',
          entryDate: 'DD-MM-YYYY',
          exactAddress: 'Frente a parque, casa esquinera color blanco...',
          grossIncome: '1500000',
          homePhone: '+506 2222-2222',
          ibanAccount: 'CR05015202001026284066',
          netIncome: '1200000',
          officePhone: '+506 2200-0000',
          otherIncomes: '0',
          profession: 'Ej: Ingeniero de Sistemas, Administrador',
          province: 'Seleccione provincia',
          referencePhone: '+506 2200-0000',
        },
        sections: {
          section1: '1. INFORMACIÓN DE CONTACTO',
          section2: '2. DOMICILIO RESIDENCIAL',
          section3: '3. DATOS LABORALES',
          section4: '4. CAPACIDAD FINANCIERA',
          section5: '5. REFERENCIA COMERCIAL Y CUENTA',
        },
      },
      headerSubtitle:
        'Ingresa la información de contacto, residencia y situación laboral/financiera del solicitante para el análisis de capacidad de pago.',
      headerTitle: 'Contacto y Laboral',
      submitButton: 'Siguiente',
      title: 'Contacto y Laboral',
    },
    steps: {
      applicant: 'Datos del Solicitante',
      companyData: 'Datos de la Empresa',
      legal: 'Persona Jurídica',
      personalData: 'Datos Personales',
      physical: 'Contacto y Laboral',
    },
  },
  history: {
    badges: {
      approved: 'APROBADO',
      draft: 'BORRADOR',
      pending: 'PENDIENTE',
      rejected: 'RECHAZADO',
    },
    banks: {
      bac: 'BAC Credomatic',
      bncr: 'Banco Nacional (BNCR)',
      carroFacil: 'Carro Fácil',
      promerica: 'Banco Promerica',
      scotiabank: 'Scotiabank',
    },
    cards: {
      additionalBanksTemplate: '(+{{count}} más)',
      applicantFallback: 'Solicitante sin nombre',
      bankFallback: 'Entidad por asignar',
      dateFallback: 'Fecha pendiente',
      identificationFallback: 'Sin identificación',
      idPrefix: 'Cédula:',
      printButton: 'Imprimir',
      printButtonA11y: 'Imprimir expediente de {{applicant}}',
      printInProgress: 'Imprimiendo...',
      printLockedMessage: 'Impresión bloqueada hasta aprobación',
      printUnavailableMessage: 'Impresión rápida no disponible',
      readyToPrint: 'Listo para imprimir',
      rejectedMessage: 'Trámite denegado internamente',
      retryButton: 'Reintentar',
      retryButtonA11y: 'Reintentar solicitud de {{applicant}}',
      vehicleFallback: 'Vehículo por definir',
      viewDossierButton: 'Ver expediente',
      viewDossierButtonA11y: 'Ver expediente de {{applicant}}',
    },
    dates: {
      amLabel: 'AM',
      monthsShort: [
        'ene',
        'feb',
        'mar',
        'abr',
        'may',
        'jun',
        'jul',
        'ago',
        'sep',
        'oct',
        'nov',
        'dic',
      ],
      pmLabel: 'PM',
    },
    empty: {
      filteredSubtitle:
        'No encontramos trámites que coincidan con tu búsqueda o filtro.',
      filteredTitle: 'Sin coincidencias',
      retryButton: 'Reintentar',
      subtitle:
        'Cuando envíes una solicitud desde Nuevo Trámite aparecerá aquí.',
      title: 'Aún no tienes trámites registrados',
    },
    errors: {
      authRequired:
        'Tu sesión ha expirado. Inicia sesión nuevamente para consultar el historial.',
      loadFailed:
        'No pudimos cargar tu historial de trámites. Por favor, inténtalo de nuevo.',
      networkError:
        'No pudimos conectarnos con el servidor. Verifica tu conexión a internet e inténtalo de nuevo.',
      printFailed:
        'No pudimos generar el documento de impresión. Por favor, inténtalo de nuevo.',
      printNotApproved: 'Impresión bloqueada hasta aprobación',
      quickPrintFailed:
        'No pudimos generar el documento de impresión. Por favor, inténtalo de nuevo.',
      timeoutError:
        'La solicitud tardó demasiado. Verifica tu conexión e inténtalo de nuevo.',
    },
    filters: {
      all: 'Todos',
      approved: 'Aprobados',
      filterTabA11y: '{{label}}, {{count}} trámites',
      pending: 'Pendientes',
      rejected: 'Rechazados',
    },
    header: {
      brandBadgeLabel: 'BUILD YOUR CREDIT',
      defaultAgency: 'Agencia Pérez Zeledón',
      notificationBellA11y: 'Abrir panel de notificaciones',
      notificationBellUnreadA11y: 'Notificaciones, {{count}} sin leer',
      screenTitle: 'Historial de Trámites',
    },
    list: {
      loadingLabel: 'Cargando historial de trámites...',
      loadingMoreLabel: 'Cargando más trámites...',
      quickPrintErrorDismissA11y: 'Cerrar alerta de impresión',
      refreshControlLabel: 'Actualizar historial',
    },
    notifications: {
      approvedDescription: '{{applicant}} · {{vehicle}}',
      approvedTitle: 'Trámite Aprobado',
      backdropA11y: 'Cerrar panel de notificaciones',
      closePanel: 'Cerrar panel',
      closePanelA11y: 'Cerrar el panel de notificaciones',
      emptyMessage: 'No tienes notificaciones recientes.',
      emptyTitle: 'Sin notificaciones',
      itemA11yTemplate: '{{state}}: {{title}}. {{description}}. {{time}}',
      markAllReadA11y: 'Marcar todas las notificaciones como leídas',
      markAsRead: 'Marcar leídas',
      readRowHint: 'Toca para abrir el expediente',
      readStateLabel: 'Notificación leída',
      rejectedDescription: '{{applicant}} · {{vehicle}}',
      rejectedTitle: 'Trámite Rechazado',
      title: 'Notificaciones',
      unknownStatusLabel: 'Actualización de trámite',
      unknownStatusMessage: 'Consulta el detalle actualizado del trámite',
      unreadCountBadge: '{{count}} nuevas',
      unreadCountSingular: '1 nueva',
      unreadRowHint: 'Toca para abrir el expediente y marcar como leída',
      unreadStateLabel: 'Notificación nueva',
    },
    relativeTime: {
      daysAgo: 'Hace {{count}} d',
      hoursAgo: 'Hace {{count}} h',
      justNow: 'Hace un momento',
      minutesAgo: 'Hace {{count}} min',
    },
    search: {
      clearSearchLabel: 'Limpiar búsqueda',
      searchInputA11y: 'Buscar trámites en el historial',
      searchPlaceholder: 'Buscar por cliente, cédula o vehículo...',
    },
  },
  navigation: {
    accessibility: {
      historyHint: 'Muestra la lista de trámites de crédito enviados',
      historyLabel: 'Historial',
      newApplicationHint: 'Abre el formulario para iniciar un nuevo trámite',
      newApplicationLabel: 'Nuevo Trámite',
      profileHint: 'Abre la vista de perfil y configuración de cuenta',
      profileLabel: 'Mi Perfil',
      tabBarLabel: 'Barra de navegación principal',
    },
    shells: {
      historySubtitle:
        'Consulta el estado y resumen de tus trámites de crédito registrados.',
      historyTitle: 'Historial',
      profileSubtitle:
        'Administra tu cuenta de asesor y preferencias de la aplicación.',
      profileTitle: 'Mi Perfil',
    },
    tabs: {
      history: 'Historial',
      newApplication: 'Nuevo Trámite',
      profile: 'Mi Perfil',
    },
  },
} as const;

export type I18nDictionary = typeof esCR;
