initializeApp().then(setupDaily).then(setupNotebook).then(setupFinishing).then(setupHealth).then(setupPatternTools).then(setupComfort).catch(error=>{status.textContent='Unable to initialize: '+error.message;});


