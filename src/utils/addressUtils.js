// Address data for Region 1 provinces
// This file contains the parsed address data from the .txt files

const addressData = {
  'Ilocos Norte': {
    province: 'Ilocos Norte',
    municipalities: {
      'Adams': ['Adams'],
      'Bacarra': ['Bani', 'Buyon', 'Cabaruan', 'Cabulalaan', 'Cabusligan', 'Cadaratan', 'Calioet-Libong', 'Casilian', 'Corocor', 'Duripes', 'Ganagan', 'Libtong', 'Macupit', 'Nambaran', 'Natba', 'Paninaan', 'Pasiocan', 'Pasngal', 'Pipias', 'Pulangi', 'Pungto', 'San Agustin I', 'San Agustin II', 'San Andres I', 'San Andres II', 'San Gabriel I', 'San Gabriel II', 'San Pedro I', 'San Pedro II', 'San Roque I', 'San Roque II', 'San Simon I', 'San Simon II', 'San Vicente', 'Sangil', 'Santa Filomena I', 'Santa Filomena II', 'Santa Rita', 'Santo Cristo I', 'Santo Cristo II', 'Tambidao', 'Teppang', 'Tubburan'],
      'Badoc': ['Alay-Nangbabaan', 'Alogoog', 'Ar-arusip', 'Aring', 'Balbaldez', 'Bato', 'Camanga', 'Canaan', 'Caraitan', 'Gabut Norte', 'Gabut Sur', 'Garreta', 'La Virgen Milagrosa', 'Labut', 'Lacuben', 'Lubigan', 'Mabusag Norte', 'Mabusag Sur', 'Madupayas', 'Morong', 'Nagrebcan', 'Napu', 'Pagsanahan Norte', 'Pagsanahan Sur', 'Paltit', 'Parang', 'Pasuc', 'Santa Cruz Norte', 'Santa Cruz Sur', 'Saud', 'Turod'],
      'Bangui': ['Abaca', 'Bacsil', 'Banban', 'Baruyen', 'Dadaor', 'Lanao', 'Malasin', 'Manayon', 'Masikil', 'Nagbalagan', 'San Lorenzo', 'Taguiporo', 'Utol'],
      'Banna': ['Balioeg', 'Bangsar', 'Barbarangay', 'Binacag', 'Bomitog', 'Bugasi', 'Caestebanan', 'Caribquib', 'Catagtaguen', 'Crispina', 'Hilario', 'Imelda', 'Lorenzo', 'Macayepyep', 'Marcos', 'Nagpatayan', 'Sinamar', 'Tabtabagan', 'Valdez', 'Valenciano'],
      'Batac': ['Ablan Poblacion', 'Acosta Poblacion', 'Aglipay', 'Baay', 'Baligat', 'Baoa East', 'Baoa West', 'Barani', 'Ben-agan', 'Bil-loca', 'Biningan', 'Bungon', 'Callaguip', 'Camandingan', 'Camguidan', 'Cangrunaan', 'Capacuan', 'Caunayan', 'Colo', 'Dariwdiw', 'Lacub', 'Mabaleng', 'Magnuang', 'Maipalig', 'Nagbacalan', 'Naguirangan', 'Palongpong', 'Palpalicong', 'Parangopong', 'Payao', 'Pimentel', 'Quiling Norte', 'Quiling Sur', 'Quiom', 'Rayuray', 'Ricarte Poblacion', 'San Julian', 'San Mateo', 'San Pedro', 'Suabit', 'Sumader', 'Tabug', 'Valdez Poblacion'],
      'Burgos': ['Ablan Sarat', 'Agaga', 'Bayog', 'Bobon', 'Buduan', 'Nagsurot', 'Paayas', 'Pagali', 'Poblacion', 'Saoit', 'Tanap'],
      'Carasi': ['Angset', 'Barbaqueso', 'Virbira'],
      'Currimao': ['Anggapang Norte', 'Anggapang Sur', 'Bimmanga', 'Cabuusan', 'Comcomloong', 'Gaang', 'Lang-ayan-Baramban', 'Lioes', 'Maglaoi Centro', 'Maglaoi Norte', 'Maglaoi Sur', 'Paguludan-Salindeg', 'Pangil', 'Pias Norte', 'Pias Sur', 'Poblacion I', 'Poblacion II', 'Salugan', 'San Simeon', 'Santa Cruz', 'Tapao-Tigue', 'Torre', 'Victoria'],
      'Dingras': ['Albano', 'Bacsil', 'Bagut', 'Baresbes', 'Barong', 'Bungcag', 'Cali', 'Capasan', 'Dancel', 'Elizabeth', 'Espiritu', 'Foz', 'Guerrero', 'Lanas', 'Lumbad', 'Madamba', 'Mandaloque', 'Medina', 'Parado', 'Peralta', 'Puruganan', 'Root', 'Sagpatan', 'Saludares', 'San Esteban', 'San Francisco', 'San Marcelino', 'San Marcos', 'Sulquiano', 'Suyo', 'Ver'],
      'Dumalneg': ['Cabaritan', 'Kalaw', 'Quibel', 'San Isidro'],
      'Marcos': ['Cacafean', 'Daquioag', 'Elizabeth', 'Escoda', 'Ferdinand', 'Fortuna', 'Imelda', 'Lydia', 'Mabuti', 'Pacifico', 'Santiago', 'Tabucbuc', 'Valdez'],
      'Nueva Era': ['Acnam', 'Barangobong', 'Barikir', 'Bugayong', 'Cabittauran', 'Caray', 'Garnaden', 'Naguillan', 'Poblacion', 'Santo Niño', 'Uguis'],
      'Paoay': ['Bacsil', 'Cabagoan', 'Cabangaran', 'Callaguip', 'Cayubog', 'Dolores', 'Laoa', 'Masintoc', 'Monte', 'Mumulaan', 'Nagbacalan', 'Nalasin', 'Nanguyudan', 'Oaig-Upay-Abulao', 'Pambaran', 'Pannaratan', 'Paratong', 'Pasil', 'Salbang', 'San Agustin', 'San Blas', 'San Juan', 'San Pedro', 'San Roque', 'Sangladan Poblacion', 'Santa Rita', 'Sideg', 'Suba', 'Sungadan', 'Surgui', 'Veronica'],
      'Pasuquin': ['Batuli', 'Binsang', 'Caruan', 'Carusikis', 'Carusipan', 'Dadaeman', 'Darupidip', 'Davila', 'Dilanis', 'Dilavo', 'Estancia', 'Naglicuan', 'Nagsanga', 'Nalvo', 'Ngabangab', 'Pangil', 'Poblacion 1', 'Poblacion 2', 'Poblacion 3', 'Poblacion 4', 'Pragata', 'Puyupuyan', 'Salpad', 'San Juan', 'Santa Catalina', 'Santa Matilde', 'Sapat', 'Sulbec', 'Sulongan', 'Surong', 'Susugaen', 'Tabungao', 'Tadao'],
      'Piddig': ['Ab-abut', 'Abucay', 'Anao', 'Arua-ay', 'Bimmanga', 'Boyboy', 'Cabaroan', 'Calambeg', 'Callusa', 'Dupitac', 'Estancia', 'Gayamat', 'Lagandit', 'Libnaoan', 'Loing', 'Maab-abaca', 'Mangitayag', 'Maruaya', 'San Antonio', 'Santa Maria', 'Sucsuquen', 'Tangaoan', 'Tonoton'],
      'Pinili': ['Aglipay', 'Apatut-Lubong', 'Badio', 'Barbar', 'Buanga', 'Bulbulala', 'Bungro', 'Cabaroan', 'Capangdanan', 'Dalayap', 'Darat', 'Gulpeng', 'Liliputen', 'Lumbaan-Bicbica', 'Nagtrigoan', 'Pagdilao', 'Pugaoan', 'Puritac', 'Puzol', 'Sucritan', 'Salanap', 'Santo Tomas', 'Tartabang', 'Upon', 'Valbuena'],
      'San Nicholas': ['San Agustin', 'San Baltazar', 'San Bartolome', 'San Cayetano', 'San Eugenio', 'San Fernando', 'San Francisco', 'San Gregorio', 'San Guillermo', 'San Ildefonso', 'San Jose', 'San Juan Bautista', 'San Lorenzo', 'San Lucas', 'San Marcos', 'San Miguel', 'San Pablo', 'San Paulo', 'San Pedro', 'San Rufino', 'San Silvestre', 'Santa Asuncion', 'Santa Cecilia', 'Santa Monica'],
      'Sarrat': ['San Agustin', 'San Andres', 'San Antonio', 'San Bernabe', 'San Cristobal', 'San Felipe', 'San Francisco', 'San Isidro', 'San Joaquin', 'San Jose', 'San Juan', 'San Leandro', 'San Lorenzo', 'San Manuel', 'San Marcos', 'San Nicolas', 'San Pedro', 'San Roque', 'San Vicente', 'Santa Barbara', 'Santa Magdalena', 'Santa Rosa', 'Santo Santiago', 'Santo Tomas'],
      'Solsona': ['Aguitap', 'Bagbag', 'Bagbago', 'Barcelona', 'Bubuos', 'Capurictan', 'Catangraran', 'Darasdas', 'Juan', 'Laureta', 'Lipay', 'Maananteng', 'Manalpac', 'Mariquet', 'Nagpatpatan', 'Nalasin', 'Puttao', 'San Juan', 'San Julian', 'Santa Ana', 'Santiago', 'Talugtog'],
      'Vintar': ['Abkir', 'Alejo Malasig', 'Alsem', 'Bago', 'Bulbulala', 'Cabangaran', 'Cabayo', 'Cabisocolan', 'Canaam', 'Columbia', 'Dagupan', 'Dipilat', 'Esperanza', 'Ester', 'Isic Isic', 'Lubnac', 'Mabanbanag', 'Malampa', 'Manarang', 'Margaay', 'Namoroc', 'Parparoroc', 'Parut', 'Pedro F. Alviar', 'Salsalamagui', 'San Jose', 'San Nicolas', 'San Pedro', 'San Ramon', 'San Roque', 'Santa Maria', 'Tamdagan', 'Visaya']
    }
  },
  'Ilocos Sur': {
    province: 'Ilocos Sur',
    municipalities: {
      'Alilem': ['Alilem Daya', 'Amilongan', 'Anaaobato', 'Daddaay', 'Dalawa', 'Kiat'],
      'Banayoyo': ['Bagbagotot', 'Banbanaal', 'Bisangol', 'Cadanglaan', 'Casilagan Norte', 'Casilagan Sur', 'Elefante', 'Guardia', 'Lintic', 'Lopez', 'Montero', 'Naguimba', 'Pila', 'Poblacion'],
      'Burgos': ['Ambugat', 'Balugang', 'Bangbangar', 'Bessang', 'Cabcaburao', 'Cadacad', 'Callitong', 'Dayanki', 'Dirdirig', 'Lesseb', 'Lubing', 'Lucaban', 'Luna', 'Macaoayan', 'Mambug', 'Manaboc', 'Mapanit', 'Nagpanaoan', 'Paduros', 'Patac', 'Poblacion Norte', 'Poblacion Sur', 'Sabangan Pinggan', 'Subadi Norte', 'Subadi Sur', 'Taliao'],
      'Cabugao': ['Alinaay', 'Aragan', 'Arnap', 'Baclig', 'Bato', 'Bonifacio', 'Bungro', 'Cacadiran', 'Caellayan', 'Carusipan', 'Catucdaan', 'Cuancabal', 'Cuantacla', 'Daclapan', 'Dardarat', 'Lipit', 'Maradodon', 'Margaay', 'Nagsantaan', 'Nagsincaoan', 'Namruangan', 'Pila', 'Pug-os', 'Quezon', 'Reppaac', 'Rizal', 'Sabang', 'Sagayaden', 'Salapasap', 'Salomague', 'Sisim', 'Turod', 'Turod-Patac'],
      'Candon': ['Allangigan Primero', 'Allangigan Segundo', 'Amguid', 'Ayudante', 'Bagani Camposanto', 'Bagani Gabor', 'Bagani Tocgo', 'Bagani Ubbog', 'Bagar', 'Balingaoan', 'Bugnay', 'Calaoaan', 'Calongbuyan', 'Caterman', 'Cubcubboot', 'Darapidap', 'Langlangca Primero', 'Oaig-Daya', 'Palacapac', 'Paras', 'Parioc Primero', 'Parioc Segundo', 'Patpata Primero', 'Patpata Segundo', 'Paypayad', 'Salvador Primero', 'Salvador Segundo', 'San Agustin', 'San Andres', 'San Antonio', 'San Isidro', 'San Jose', 'San Juan', 'San Nicolas', 'San Pedro', 'Santo Tomas', 'Tablac', 'Talogtog', 'Tamurong Primero', 'Tamurong Segundo', 'Villarica'],
      'Caoayan': ['Anonang Mayor', 'Anonang Menor', 'Baggoc', 'Callaguip', 'Caparacadan', 'Don Alejandro Quirolgico', 'Don Dimas Querubin', 'Don Lorenzo Querubin', 'Fuerte', 'Manangat', 'Naguilian', 'Nansuagao', 'Pandan', 'Pantay Tamurong', 'Pantay-Quitiquit', 'Puro', 'Villamar'],
      'Cervantes': ['Aluling', 'Comillas North', 'Comillas South', 'Concepcion', 'Dinwede East', 'Dinwede West', 'Libang', 'Malaya', 'Pilipil', 'Remedios', 'Rosario', 'San Juan', 'San Luis'],
      'Galimuyod': ['Abaya', 'Baracbac', 'Bidbiday', 'Bitong', 'Borobor', 'Calimugtong', 'Calongbuyan', 'Calumbaya', 'Daldagan', 'Kilang', 'Legaspi', 'Mabayag', 'Matanubong', 'Mckinley', 'Nagsingcaoan', 'Oaig-Daya', 'Pagangpang', 'Patac', 'Poblacion', 'Rubio', 'Sabangan-Bato', 'Sacaang', 'San Vicente', 'Sapang'],
      'Gregorio del Pilar': ['Aldonso', 'Bussot', 'Concepcion', 'Dapdappig', 'Matue-Butarag', 'Poblacion Norte', 'Poblacion Sur'],
      'Lidlidda': ['Banucal', 'Bequi-Walin', 'Bugui', 'Calungbuyan', 'Carcarabasa', 'Labut', 'Poblacion Norte', 'Poblacion Sur', 'San Vicente', 'Suysuyan', 'Tay-ac'],
      'Magsingal': ['Alangan', 'Bacar', 'Barbarit', 'Bungro', 'Cabaroan', 'Cadanglaan', 'Caraisan', 'Dacutan', 'Labut', 'Maas-asin', 'Macatcatud', 'Manzante', 'Maratudo', 'Miramar', 'Namalpalan', 'Napo', 'Pagsanaan Norte', 'Pagsanaan Sur', 'Panay Norte', 'Panay Sur', 'Patong', 'Puro', 'San Basilio', 'San Clemente', 'San Julian', 'San Lucas', 'San Ramon', 'San Vicente', 'Santa Monica', 'Sarsaracat'],
      'Nagbukel': ['Balaweg', 'Bandril', 'Bantugo', 'Cadacad', 'Casilagan', 'Casocos', 'Lapting', 'Mapisi', 'Mission', 'Poblacion East', 'Poblacion West', 'Taleb'],
      'Narvacan': ['Abuor', 'Ambulogan', 'Aquib', 'Banglayan', 'Bantay Abot', 'Bulanos', 'Cadacad', 'Cagayungan', 'Camarao', 'Casilagan', 'Codoog', 'Dasay', 'Dinalaoan', 'Estancia', 'Lanipao', 'Lungog', 'Margaay', 'Marozo', 'Naguneg', 'Orence', 'Pantoc', 'Paratong', 'Parparia', 'Quinarayan', 'Rivadavia', 'San Antonio', 'San Jose', 'San Pablo', 'San Pedro', 'Santa Lucia', 'Sarmingan', 'Sucoc', 'Sulvec', 'Turod'],
      'Quirino': ['Banoen', 'Cayus', 'Lamag', 'Legleg', 'Malideg', 'Namitpit', 'Patiacan', 'Patungcaleo', 'Suagayan'],
      'Salcedo': ['Atabay', 'Balidbid', 'Baluarte', 'Baybayading', 'Boguibog', 'Bulala-Leguey', 'Calangcuasan', 'Culiong', 'Dinaratan', 'Kaliwakiw', 'Kinmarin', 'Lucbuban', 'Madarang', 'Maligcong', 'Pias', 'Poblacion Norte', 'Poblacion Sur', 'San Gaspar', 'San Tiburcio', 'Sorioan', 'Ubbog'],
      'San Emilio': ['Cabaroan', 'Kalumsing', 'Lancuas', 'Matibuey', 'Paltoc', 'San Miliano', 'Sibsibbu', 'Tiagan'],
      'San Esteban': ['Ansad', 'Apatot', 'Bateria', 'Cabaroan', 'Cappa-cappa', 'Poblacion', 'San Nicolas', 'San Pablo', 'San Rafael', 'Villa Quirino'],
      'San Juan': ['Asilang', 'Bacsil', 'Baliw', 'Bannuar', 'Barbar', 'Cabanglotan', 'Cacandongan', 'Camanggaan', 'Camindoroan', 'Caronoan', 'Darao', 'Dardarat', 'Guimod Norte', 'Guimod Sur', 'Immayos Norte', 'Immayos Sur', 'Labnig', 'Lapting', 'Lira', 'Malamin', 'Muraya', 'Nagsabaran', 'Nagsupotan', 'Pandayan', 'Refaro', 'Resurreccion', 'Sabangan', 'San Isidro', 'Saoang', 'Solotsolot', 'Sunggiam', 'Surngit'],
      'San Vicente': ['Bantaoay', 'Bayubay Norte', 'Bayubay Sur', 'Lubong', 'Poblacion', 'Pudoc', 'San Sebastian'],
      'Santa': ['Ampandula', 'Banaoang', 'Basug', 'Bucalag', 'Cabangaran', 'Calungboyan', 'Casiber', 'Dammay', 'Labut Norte', 'Labut Sur', 'Mabilbila Norte', 'Mabilbila Sur', 'Magsaysay District', 'Manueva', 'Marcos', 'Nagpanaoan', 'Namalangan', 'Oribi', 'Pasungol', 'Quezon', 'Quirino', 'Rancho', 'Rizal', 'Sacuyya Norte', 'Sacuyya Sur'],
      'Santa Catalina': ['Cabaroan', 'Cabittaogan', 'Cabuloan', 'Pangada', 'Paratong', 'Poblacion', 'Sinabaan', 'Subec', 'Tamorong'],
      'Santa Cruz': ['Amarao', 'Babayoan', 'Bacsayan', 'Banay', 'Bayugao Este', 'Bayugao Oeste', 'Besalan', 'Bugbuga', 'Calaoaan', 'Camanggaan', 'Candalican', 'Capariaan', 'Casilagan', 'Coscosnong', 'Daligan', 'Dili', 'Gabor Norte', 'Gabor Sur', 'Lalong', 'Lantag', 'Las-ud', 'Mambog', 'Mantanas', 'Nagtengnga', 'Padaoil', 'Paratong', 'Pattiqui', 'Pidpid', 'Pilar', 'Pinipin', 'Poblacion Este', 'Poblacion Norte', 'Poblacion Sur', 'Poblacion Weste', 'Quinfermin', 'Quinsoriano', 'Sagat', 'San Antonio', 'San Jose', 'San Pedro', 'Saoat', 'Sevilla', 'Sidaoen', 'Suyo', 'Tampugo', 'Turod', 'Villa Garcia', 'Villa Hermosa', 'Villa Laurencia'],
      'Santa Lucia': ['Alincaoeg', 'Angkileng', 'Arangin', 'Ayusan', 'Banbanaba', 'Bani', 'Bao-as', 'Barangobong', 'Buliclic', 'Burgos', 'Cabaritan', 'Catayagan', 'Conconig East', 'Conconig West', 'Damacuag', 'Luba', 'Lubong', 'Nagrebcan', 'Nagtablaan', 'Namatican', 'Nangalisan', 'Palali Norte', 'Palali Sur', 'Paoc Norte', 'Paoc Sur', 'Paratong', 'Pila East', 'Pila West', 'Quinabalayangan', 'Ronda', 'Sabuanan', 'San Juan', 'San Pedro', 'Sapang', 'Suagayan', 'Vical'],
      'Santa Maria': ['Ag-agrao', 'Ampuagan', 'Baballasioan', 'Baliw Daya', 'Baliw Laud', 'Bia-o', 'Butir', 'Cabaroan', 'Danuman East', 'Danuman West', 'Dunglayan', 'Gusing', 'Langaoan', 'Laslasong Norte', 'Laslasong Sur', 'Laslasong West', 'Lesseb', 'Lingsat', 'Lubong', 'Maynganay Norte', 'Maynganay Sur', 'Nagsayaoan', 'Nagtupacan', 'Nalvo', 'Pacang', 'Penned', 'Poblacion Norte', 'Poblacion Sur', 'Silag', 'Sumagui', 'Suso', 'Tangaoan', 'Tinaan'],
      'Santiago': ['Al-aludig', 'Ambucao', 'Baybayabas', 'Bigbiga', 'Bulbulala', 'Busel-busel', 'Butol', 'Caburao', 'Dan-ar', 'Gabao', 'Guinabang', 'Imus', 'Lang-ayan', 'Mambug', 'Nalasin', 'Olo-olo Norte', 'Olo-olo Sur', 'Poblacion Norte', 'Poblacion Sur', 'Sabangan', 'Salincub', 'San Jose', 'San Roque', 'Ubbog'],
      'Santo Domingo': ['Binalayangan', 'Binongan', 'Borobor', 'Cabaritan', 'Cabigbigaan', 'Calautit', 'Calay-ab', 'Camestizoan', 'Casili', 'Flora', 'Lagatit', 'Laoingen', 'Lussoc', 'Nagbettedan', 'Naglaoa-an', 'Nalasin', 'Nambaran', 'Nanerman', 'Napo', 'Padu Chico', 'Padu Grande', 'Paguraper', 'Panay', 'Pangpangdan', 'Parada', 'Paras', 'Poblacion', 'Puerta Real', 'Pussuac', 'Quimmarayan', 'San Pablo', 'Santa Cruz', 'Santo Tomas', 'Sived', 'Suksukit', 'Vacunero'],
      'Sugpon': ['Balbalayang', 'Banga', 'Caoayan', 'Danac', 'Licungan', 'Pangotan'],
      'Suyo': ['Baringcucurong', 'Cabugao', 'Man-atong', 'Patoc-ao', 'Poblacion', 'Suyo Proper', 'Urzadan', 'Uso'],
      'Tagudin': ['Ag-aguman', 'Ambalayat', 'Baracbac', 'Bario-an', 'Baritao', 'Becques', 'Bimmanga', 'Bio', 'Bitalag', 'Borono', 'Bucao East', 'Bucao West', 'Cabaroan', 'Cabugbugan', 'Cabulanglangan', 'Dacutan', 'Dardarat', 'Del Pilar', 'Farola', 'Gabur', 'Garitan', 'Jardin', 'Lacong', 'Lantag', 'Las-ud', 'Libtong', 'Lubnac', 'Magsaysay', 'Malacañang', 'Pacac', 'Pallogan', 'Pudoc East', 'Pudoc West', 'Pula', 'Quirino', 'Ranget', 'Rizal', 'Salvacion', 'San Miguel', 'Sawat', 'Tallaoen', 'Tampugo', 'Tarangotong']
    }
  },
  'La Union': {
    province: 'La Union',
    municipalities: {
      'Agoo': ['Ambitacay', 'Balawarte', 'Capas', 'Consolacion', 'Macalva Central', 'Macalva Norte', 'Macalva Sur', 'Nazareno', 'Purok', 'San Agustin East', 'San Agustin Norte', 'San Agustin Sur', 'San Antonio', 'San Francisco', 'San Isidro Norte', 'San Isidro Sur', 'San Joaquin Norte', 'San Joaquin Sur', 'San Jose', 'San Jose Norte', 'San Jose Sur', 'San Manuel Norte', 'San Manuel Sur', 'San Miguel', 'San Nicolas Central', 'San Nicolas East', 'San Nicolas West', 'San Pedro', 'San Roque East', 'San Roque West', 'San Vicente Norte', 'San Vicente Sur', 'Santa Fe', 'Santa Maria', 'Santa Monica', 'Santa Rita', 'Santo Tomas Norte', 'Santo Tomas Sur', 'Tebag East', 'Tebag West', 'Tubao', 'Ubagan', 'Balayata', 'Calapangan', 'Darigayos', 'Maura', 'Oaqui', 'Poblacion', 'Santa Barbara'],
      'Aringay': ['Alaska', 'Basca', 'Dulao', 'Gallano', 'Macabato', 'Manga', 'Pangao-aoan East', 'Pangao-aoan West', 'Poblacion', 'Samara', 'San Benito Sur', 'San Benito Norte', 'San Eugenio', 'San Juan East', 'San Simon East', 'San Simon West', 'Santa Cecilia', 'Santa Lucia', 'Santa Rita East', 'Santa Rita West', 'Santo Rosario East', 'Santo Rosario West', 'Taboc', 'Tavora Proper'],
      'Bacnotan': ['Agtipal', 'Arosip', 'Bacqui', 'Bacsil', 'Bagutot', 'Ballogo', 'Baroro', 'Bitalag', 'Bulala', 'Burayoc', 'Bussaoit', 'Cabaroan', 'Cabarsican', 'Cabugao', 'Calautit', 'Carcarmay', 'Casiaman', 'Galongen', 'Guinabang', 'Legleg', 'Lisqueb', 'Mabanengbeng 1st', 'Mabanengbeng 2nd', 'Maragayap', 'Nagatiran', 'Nagsaraboan', 'Nagsimbaanan', 'Nangalisan', 'Narra', 'Ortega', 'Oya-oy', 'Paagan', 'Pandan', 'Pang-pang', 'Poblacion', 'Quirino', 'Raois', 'Salincob', 'San Martin', 'Santa Cruz', 'Santa Rita', 'Sapilang', 'Sayoan', 'Sipulo', 'Tammocalao', 'Ubbog', 'Zaragosa'],
      'Bagulin': ['Alibangsay', 'Baay', 'Cambaly', 'Cardiz', 'Dagup', 'Libbo', 'Suyo (Poblacion)', 'Tagudtud', 'Tio-angan', 'Wallayan'],
      'Balaoan': ['Almieda', 'Antonino', 'Apatut', 'Ar-arampang', 'Baracbac Este', 'Baracbac Oeste', 'Bet-ang', 'Bulbulala', 'Bungol', 'Butubut Este', 'Butubut Norte', 'Butubut Oeste', 'Butubut Sur', 'Cabuaan Oeste (Pob.)', 'Calliat', 'Calungbuyan', 'Camiling', 'Dr. Camilo Osias Poblacion (Cabuaan Este)', 'Masupe', 'Nagsabaran Norte', 'Nagsabaran Sur', 'Nalasin', 'Pagleddegan', 'Pa-o', 'Pantar Norte', 'Pantar Sur', 'Paraoir', 'Patpata', 'Sabang Norte', 'Sabang Sur', 'Sablut', 'San Pablo', 'Sinapangan Norte', 'Sinapangan Sur', 'Tal-lipugo', 'Ubbog Norte'],
      'Bangar': ['Agdeppa', 'Alzate', 'Bangaoilan East', 'Bangaoilan West', 'Barraca', 'Cadapli', 'Caggao', 'Central East No. 1 (Poblacion)', 'Central East No. 2 (Poblacion)', 'Central West No. 1 (Poblacion)', 'Central West No. 2 (Poblacion)', 'Central West No. 3 (Poblacion)', 'Consuegra', 'General Prim East', 'General Prim West', 'General Terrero', 'Luzong Norte', 'Luzong Sur', 'Maria Cristina East', 'Maria Cristina West', 'Mindoro', 'Nagsabaran', 'Paratong No. 3', 'Paratong No. 4', 'Paratong Norte', 'Quintarong', 'Reyna Regente', 'Rissing', 'San Blas', 'San Cristobal', 'Sinapangan Norte', 'Sinapangan Sur', 'Ubbog'],
      'Bauang': ['Acao', 'Baccuit Norte', 'Baccuit Sur', 'Bagbag', 'Ballay', 'Bawanta', 'Boy-utan', 'Bucayab', 'Cabalayangan', 'Cabisilan', 'Calumbaya', 'Carmay', 'Casilagan', 'Central East (Poblacion)', 'Central West (Poblacion)', 'Dili', 'Disso-or', 'Guerrero', 'Lower San Agustin', 'Nagrebcan', 'Pagdalagan Sur', 'Palintucang', 'Palugsi-Limmansangan', 'Parian Este', 'Parian Oeste', 'Paringao', 'Payocpoc Norte Este', 'Payocpoc Norte Oeste', 'Payocpoc Sur', 'Pilar', 'Pottot', 'Pudoc', 'Pugo', 'Quinavite', 'Santa Monica', 'Santiago', 'Taberna', 'Upper San Agustin', 'Urayong'],
      'Burgos': ['Agpay', 'Bilis', 'Caoayan', 'Dalacdac', 'Delles', 'Imelda', 'Libtong', 'Linuan', 'Lower Tumapoc', 'New Poblacion (Poblacion)', 'Old Poblacion (Poblacion)', 'Upper Tumapoc'],
      'Caba': ['Bautista', 'Gana', 'Juan Cartas', 'Las-ud', 'Liquicia', 'Poblacion Norte', 'Poblacion Sur', 'San Carlos', 'San Cornelio', 'San Fermin', 'San Gregorio', 'San Jose', 'Santiago Norte', 'Santiago Sur', 'Talingoog', 'Urayong', 'Wenceslao'],
      'Luna': ['Alcala', 'Ayaoan', 'Barangobong', 'Barrientos', 'Bungro', 'Buselbusel', 'Cabalitocan', 'Cantoria No. 1', 'Cantoria No. 2', 'Cantoria No. 3', 'Cantoria No. 4', 'Carisquis', 'Darigayos', 'Magallanes', 'Magsiping', 'Mamay', 'Nagrebcan', 'Nalvo Norte', 'Nalvo Sur', 'Napaset', 'Oaqui No. 1', 'Oaqui No. 2', 'Oaqui No. 3', 'Oaqui No. 4', 'Pila', 'Pitpitac', 'Rimos No. 1', 'Rimos No. 2', 'Rimos No. 3', 'Rimos No. 4', 'Rimos No. 5', 'Rissing', 'Salcedo', 'Santo Domingo Norte', 'Santo Domingo Sur', 'Sucoc Norte', 'Sucoc Sur', 'Suyo', 'Tallaoen', 'Victoria'],
      'Naguilian': ['Aguioas', 'Al-alinao Norte', 'Al-alinao Sur', 'Ambaracao Norte', 'Ambaracao Sur', 'Angin', 'Balecbec', 'Bancagan', 'Baraoas Norte', 'Baraoas Sur', 'Bariquir', 'Bato', 'Bimmotobot', 'Cabaritan Norte', 'Cabaritan Sur', 'Casilagan', 'Dal-lipaoen', 'Daramuangan', 'Guesset', 'Gusing Norte', 'Gusing Sur', 'Imelda', 'Lioac Norte', 'Lioac Sur', 'Magungunay', 'Mamat-ing Norte', 'Mamat-ing Sur', 'Nagsidorisan', 'Natividad (Poblacion)', 'Ortiz (Poblacion)', 'Ribsuan', 'San Antonio', 'San Isidro', 'Sili', 'Suguidan Norte', 'Suguidan Sur', 'Tuddingan'],
      'Pugo': ['Ambalite', 'Ambangonan', 'Cares', 'Cuenca', 'Duplas', 'Maoasoas Norte', 'Maoasoas Sur', 'Palina', 'Poblacion East', 'Poblacion West', 'San Luis', 'Saytan', 'Tavora East', 'Tavora Proper'],
      'Rosario': ['Alipang', 'Ambangonan', 'Amlang', 'Bacani', 'Bangar', 'Bani', 'Bong-og', 'Butacan', 'Cadumanian', 'Camp One', 'Carunuan', 'Casilagan', 'Cataguingtingan', 'Concepcion', 'Damortis', 'Gumot-nagcolaran', 'Inabaan', 'Nagcuralan', 'Olingay', 'Padang', 'Poblacion East', 'Poblacion West', 'Puzon', 'Ramas', 'Salincob', 'San Jose', 'Subusub', 'Tabtabungao', 'Tanglag', 'Sinaleng', 'Udiao', 'Villarosa', 'Antipas'],
      'San Fernando': ['Abut', 'Ambangonan', 'Amburusay', 'Anonas', 'Antipolo', 'Apalla', 'Apaleng', 'Bacsil', 'Bactad', 'Bagakay', 'Bangbangolan', 'Bangcusay', 'Baraoas', 'Bato', 'Biday', 'Birunget', 'Bitao', 'Bitoon', 'Bungro', 'Cabaroan', 'Cabugao', 'Calabugao', 'Canaoay', 'Carlatan', 'Catbangen', 'Dalumpinas Este', 'Dalumpinas Oeste', 'Dallangayan Este', 'Dallangayan Oeste', 'Ilocanos Norte', 'Ilocanos Sur', 'Lingsat', 'Madayegdeg', 'Mameltac', 'Mamina', 'Nagturot', 'Namuac', 'Namtutan', 'Narra Este', 'Narra Oeste', 'Pagdaraoan', 'Pagdalagan', 'Pagudpud', 'Parian', 'Pias', 'Poblacion (Barangay I)', 'Poblacion (Barangay II)', 'Poblacion (Barangay III)', 'Poblacion (Barangay IV)', 'Poro', 'Puspus', 'Sagayad', 'San Agustin', 'San Francisco', 'San Vicente', 'Saoay', 'Sibuan-Otong', 'Tanquigan', 'Tebag East', 'Tebag Weste'],
      'San Gabriel': ['Amontoc', 'Apayao', 'Balbalayang', 'Bayabas', 'Bucao', 'Bumbuneg', 'Daking', 'Lacong', 'Lipay Este', 'Lipay Norte', 'Lipay Proper', 'Lipay Sur', 'Lon-oy', 'Poblacion', 'Polipol'],
      'San Juan': ['Allangigan', 'Aludaid', 'Bacsayan', 'Balballosa', 'Bambanay', 'Bugbugcao', 'Caarusipan', 'Cabaroan', 'Cabugnayan', 'Cacapian', 'Caculangan', 'Calincamasan', 'Casilagan', 'Catdongan', 'Dangdangla', 'Dasay', 'Dinanum', 'Duplas', 'Guinguinabang', 'Ili Norte (Poblacion)', 'Ili Sur (Poblacion)', 'Legleg', 'Lubing', 'Nadsaag', 'Nagsabaran', 'Naguirangan', 'Naguituban', 'Nagyubuyuban', 'Oaquing', 'Pacpacac', 'Pagdildilan', 'Panicsican', 'Quidem', 'San Felipe', 'Santa Rosa', 'Santo Rosario', 'Saracat', 'Sinapangan', 'Taboc', 'Talogtog', 'Urbiztondo'],
      'Santo Tomas': ['Ambitacay', 'Bail', 'Balaoc', 'Balsaan', 'Baybay', 'Cabaruan', 'Casantaan', 'Casilagan', 'Cupang', 'Damortis', 'Fernando', 'Kauswagan', 'Kinan-oan', 'La Union', 'La Victoria', 'Linong', 'Lomboy', 'Malabago', 'Namboongan', 'Namonitan', 'Patac', 'Poblacion', 'Pongpong', 'Tubod'],
      'Santol': ['Corrooy', 'Lettac Norte', 'Lettac Sur', 'Mangaan', 'Paagan', 'Poblacion', 'Puguil', 'Ramot', 'Sapdaan', 'Sasaba', 'Tubaday'],
      'Sudipen': ['Bigbiga', 'Bulalaan', 'Castro', 'Duplas', 'Ilocano', 'Ipet', 'Maliclico', 'Namaltugan', 'Old Central (Nagpanaoan)', 'Poblacion', 'Porporiket', 'San Francisco Norte', 'San Francisco Sur', 'Sengngat', 'Turod', 'Up-uplas'],
      'Tubao': ['Amallapay', 'Anduyan', 'Caoigue', 'Francia Sur', 'Francia West', 'Garcia', 'Gonzales', 'Halog East', 'Halog West', 'Leones East', 'Leones West', 'Lloren', 'Lut-ay', 'Poblacion', 'Pugaro', 'Raois', 'Rizal', 'Tavora Proper']
    }
  },
  'Pangasinan': {
    province: 'Pangasinan',
    municipalities: {
      'Agno': ['Allabon', 'Aloleng', 'Bangan-Oda', 'Baruan', 'Boboy', 'Cayungnan', 'Dangley', 'Gayusan', 'Magsaysay', 'Macaboboni', 'Mataingting', 'Namatec', 'Poblacion East', 'Poblacion West', 'Sabangan', 'San Juan', 'Tupa'],
      'Aguilar': ['Bayaoas', 'Baybay', 'Bocboc East', 'Bocboc West', 'Buer', 'Cabuluan', 'Laoag', 'Maulong', 'Niñoy', 'Panacol', 'Poblacion', 'Don Gregorio', 'Pogomboa', 'San Jose', 'Tambogan', 'Tawin-tawin'],
      'Alcala': ['Anulid', 'Atainan', 'Bersamin', 'Canarvacanan', 'Caranglaan', 'Curareng', 'Gualsic', 'Kisikis', 'Laoac', 'Macayo', 'Magallanes', 'Magsaysay', 'Malasin', 'Pindangan', 'Poblacion', 'Poblacion Norte', 'Poblacion Sur', 'Poblacion West', 'San Pedro Apartado', 'Sual', 'Tambac'],
      'Alaminos (City)': ['Alos', 'Amandiego', 'Amangbangan', 'Balangobong', 'Balayang', 'Baleyadaan', 'Bisocol', 'Bolaney', 'Bued', 'Cabacaraan', 'Cabatuan', 'Cayucay', 'Dulacac', 'Inerangan', 'Judge G. R. Alvear (Poblacion)', 'Linmansangan', 'Lucap', 'Maawi', 'Magsaysay', 'Palamis', 'Pandayan (Poblacion)', 'Pangapisan', 'Pao', 'Poblacion A', 'Poblacion B', 'Poblacion C', 'Poblacion D', 'Poblacion E', 'Poblacion F', 'Poblacion G', 'Poblacion H', 'Poblacion I', 'Poblacion II', 'Poblacion III', 'Poblacion IV', 'Poblacion V', 'San Roque', 'Tangcaran', 'Victoria'],
      'Anda': ['Almaria', 'Awile', 'Bacong', 'Badiang', 'Buenasuerte', 'Cabungan', 'Candabong', 'Casica', 'Dolaoan', 'Godofredo', 'Katipunan', 'Linawan', 'Lundag', 'Macaleeng', 'Poblacion', 'Talisay'],
      'Asingan': ['Ariston Este', 'Ariston Weste', 'Bantog', 'Baro', 'Bobonan', 'Cabalitian', 'Calepaan', 'Carosucan Norte', 'Carosucan Sur', 'Coldit', 'Domanpot', 'Dupac', 'Macalong', 'Palaris', 'Poblacion East', 'Poblacion West', 'San Vicente Este', 'San Vicente Weste', 'Sanchez', 'Sobol', 'Toboy'],
      'Balungao': ['Angayan Norte', 'Angayan Sur', 'Capulaan', 'Esmeralda', 'Kita-kita', 'Mabini', 'Mauban', 'Poblacion', 'Pugaro', 'Rajal', 'San Andres', 'San Aurelio 1st', 'San Aurelio 2nd', 'San Aurelio 3rd', 'San Joaquin', 'San Julian', 'San Leon', 'San Marcelino', 'San Miguel', 'San Raymundo'],
      'Bani': ['Ambabaay', 'Aporao', 'Arwas', 'Ballag', 'Banog Norte', 'Banog Sur', 'Calabeng', 'Centro Toma', 'Colayo', 'Dacap Norte', 'Dacap Sur', 'Garrita', 'Luac', 'Macabit', 'Masidem', 'Poblacion', 'Quinaoayanan', 'Ranao', 'Ranom Iloco', 'San Jose', 'San Miguel', 'San Simon', 'San Vicente', 'Tiep', 'Tipor', 'Tugui Grande', 'Tugui Norte'],
      'Basista': ['Anambongan', 'Bayoyong', 'Cabeldatan', 'Dumpay', 'Malimpec East', 'Mapolopolo', 'Nalneran', 'Navatat', 'Obong', 'Osmeña Sr.', 'Palma', 'Patacbo', 'Poblacion'],
      'Bautista': ['Artacho', 'Baluyot', 'Cabuaan', 'Cacandongan', 'Diaz', 'Ketegan', 'Nandacan', 'Nibaliw Norte', 'Nibaliw Sur', 'Palisoc', 'Poblacion East', 'Poblacion West', 'Pogo', 'Poponto', 'Primicias', 'Sinabaan', 'Vacante', 'Villanueva'],
      'Bayambang': ['Alingga', 'Amamperez', 'Amancosiling Norte', 'Amancosiling Sur', 'Ambayat I', 'Ambayat II', 'Apalen', 'Asin', 'Ataynan', 'Bacnono', 'Balaybuaya', 'Banaban', 'Bani', 'Batangcaoa', 'Beleng', 'Bical Norte', 'Bical Sur', 'Bongato East', 'Bongato West', 'Buayaen', 'Buenlag 1st', 'Buenlag 2nd', 'Cadre Site', 'Carungay', 'Caturay', 'Darawey (Tangal)', 'Duera', 'Dusoc', 'Hermoza', 'Idong', 'Inanlorenza', 'Inirangan', 'Iton', 'Langiran', 'Ligue', 'M. H. del Pilar', 'Macayocayo', 'Magsaysay', 'Maigpa', 'Malimpec', 'Malioer', 'Managos', 'Manambong Norte', 'Manambong Parte', 'Manambong Sur', 'Mangayao', 'Nalsian Norte', 'Nalsian Sur', 'Pangdel', 'Pantol', 'Paragos', 'Poblacion Sur', 'Pugo', 'Reynado', 'San Gabriel 1st', 'San Gabriel 2nd', 'San Vicente', 'Sangcagulis', 'Sanlibo', 'Sapang', 'Tamaro', 'Tambac', 'Tampog', 'Tanolong', 'Tatarac', 'Telbang', 'Tococ East', 'Tococ West', 'Warding', 'Wawa', 'Zone I (Poblacion)', 'Zone II (Poblacion)', 'Zone III (Poblacion)', 'Zone IV (Poblacion)', 'Zone V (Poblacion)', 'Zone VI (Poblacion)', 'Zone VII (Poblacion)'],
      'Binalonan': ['Balangobong', 'Bued', 'Bugayong', 'Camangaan', 'Canarvacanan', 'Capas', 'Cili', 'Dumayat', 'Linmansangan', 'Mangcasuy', 'Moreno', 'Pasileng Norte', 'Pasileng Sur', 'Poblacion', 'San Felipe Central', 'San Felipe Sur', 'San Pablo', 'Santa Catalina', 'Santa Maria Norte', 'Santiago', 'Santo Niño', 'Sumabnit', 'Tabuyoc', 'Vacante'],
      'Binmaley': ['Amancoro', 'Balagan', 'Balogo', 'Basing', 'Baybay Lopez', 'Baybay Polong', 'Biec', 'Buenlag', 'Calit', 'Caloocan Dupo', 'Caloocan Norte', 'Caloocan Sur', 'Camaley', 'Canaoalan', 'Dulag', 'Gayaman', 'Linoc', 'Lomboy', 'Malindong', 'Manat', 'Nagpalangan', 'Naguilayan', 'Pallas', 'Papagueyan', 'Parayao', 'Poblacion', 'Pototan', 'Sabangan', 'Salapingao', 'San Isidro Norte', 'San Isidro Sur', 'Santa Rosa', 'Tombor'],
      'Bolinao': ['Arnedo', 'Balingasay', 'Binabalian', 'Cabuyao', 'Catuday', 'Catungi', 'Concordia (Poblacion)', 'Culang', 'Dewey', 'Estanza', 'Germinal (Poblacion)', 'Goyoden', 'Ilogmalino', 'Lambes', 'Liwa-liwa', 'Lucero', 'Luciente 1.0 (J. Celeste)', 'Luciente 2.0', 'Luna', 'Patar', 'Pilar', 'Salud', 'Samang Norte', 'Samang Sur', 'Sampaloc', 'San Roque', 'Tara', 'Tupa', 'Victory', 'Zaragoza'],
      'Bugallon': ['Angarian', 'Asinan', 'Bacabac', 'Baňaga', 'Bolaoen', 'Buenlag', 'Cabayaoasan', 'Cayanga', 'Gueset', 'Hacienda', 'Laguit Centro', 'Laguit Padilla', 'Magtaking', 'Pangascasan', 'Pantal', 'Poblacion', 'Polong', 'Portic', 'Salasa', 'Salomague Norte', 'Salomague Sur', 'Samat', 'San Francisco', 'Umanday'],
      'Burgos': ['Anapao (Bur Anapac)', 'Cacayasen', 'Concordia', 'Don Matias', 'Ilio-ilio (Iliw-iliw)', 'Papallasen', 'Poblacion', 'Pogoruac', 'San Miguel', 'San Pascual', 'San Vicente', 'Sapa Grande', 'Sapa Pequeña', 'Tambacan'],
      'Calasiao': ['Ambonao', 'Ambuetel', 'Banaoang', 'Bued', 'Buenlag', 'Cabilocaan', 'Dinalaoan', 'Doyong', 'Gabon', 'Lasip', 'Longos', 'Lumbang', 'Macabito', 'Malabago', 'Mancup', 'Nagsaing', 'Nalsian', 'Poblacion East', 'Poblacion West', 'Quesban', 'San Miguel', 'San Vicente', 'Songkoy', 'Talibaew'],
      'Dagupan (City)': ['Bacayao Norte', 'Bacayao Sur', 'Barangay I (T. Bugallon)', 'Barangay II (Nueva)', 'Barangay IV (Zamora)', 'Bolosan', 'Bonuan Binloc', 'Bonuan Boquig', 'Bonuan Gueset', 'Calmay', 'Carael', 'Caranglaan', 'Herrero-Perez', 'Lasip Chico', 'Lasip Grande', 'Lomboy', 'Lucao', 'Malued', 'Mamalingling', 'Mangin', 'Mayombo', 'Pantal', 'Poblacion Oeste', 'Pogo Chico', 'Pogo Grande', 'Pugaro Suit', 'Salapingao', 'Salisay', 'Tambac', 'Tapuac', 'Tebeng'],
      'Dasol': ['Alilao', 'Amalbalan', 'Bobonot', 'Eguia', 'Gais-Guipe', 'Hermosa', 'Macalang', 'Magsaysay', 'Malacapas', 'Malimpin', 'Osmeña', 'Petal', 'Poblacion', 'San Vicente', 'Tambac', 'Tambobong', 'Uli', 'Viga'],
      'Infanta': ['Babuyan', 'Bamban', 'Batang', 'Bayambang', 'Cato', 'Doliman', 'Fatima', 'Maya', 'Nangalisan', 'Nayom', 'Pita', 'Poblacion', 'Potol'],
      'Labrador': ['Bolo', 'Bongalon', 'Dulig', 'Laois', 'Magsaysay', 'Poblacion', 'San Gonzalo', 'San Jose', 'Tobuan', 'Uyong'],
      'Laoac': ['Anis', 'Balligi', 'Banuar', 'Botique', 'Caaringayan', 'Cabilaoan West', 'Cabulalaan', 'Calaoagan', 'Calmay', 'Casampagaan', 'Casanestebanan', 'Casantiagoan', 'Domingo Alarcio (also known as Cabilaoan East)', 'Inmanduyan', 'Lebueg', 'Maraboc', 'Nanbagatan', 'Panaga', 'Poblacion', 'Talogtog', 'Turko', 'Yatyat'],
      'Lingayen': ['Aliwekwek', 'Baay', 'Balangobong', 'Balococ', 'Bantayan', 'Basing', 'Capandanan', 'Domalandan Center', 'Domalandan East', 'Domalandan West', 'Dorongan', 'Dulag', 'Estanza', 'Lasip', 'Libsong East', 'Libsong West', 'Malawa', 'Malimpuec', 'Maniboc', 'Matalava', 'Naguelguel', 'Namolan', 'Pangapisan North', 'Pangapisan Sur', 'Poblacion', 'Quibaol', 'Rosario', 'Sabangan', 'Talogtog', 'Tonton', 'Tumbar', 'Wawa'],
      'Mabini': ['Bacnit', 'Barlo', 'Caabiangaan', 'Cabanaetan', 'Cabinuangan', 'Calzada', 'Caranglaan', 'De Guzman', 'Luna (formerly Balayang)', 'Magalong', 'Nibaliw', 'Patar', 'Poblacion', 'San Pedro', 'Tagudin', 'Villacorta'],
      'Malasiqui': ['Abonagan', 'Agdao', 'Alacan', 'Aliaga', 'Amacalan', 'Anolid', 'Apaya', 'Asin Este', 'Asin Weste', 'Bacundao Este', 'Bacundao Weste', 'Bakitiw', 'Balite', 'Banawang', 'Barang', 'Bawer', 'Binalay', 'Bobon', 'Bolaoit', 'Bongar', 'Butao', 'Cabatling', 'Cabueldatan', 'Calbueg', 'Canan Norte', 'Canan Sur', 'Cawayan Bogtong', 'Don Pedro', 'Gatang', 'Goliman', 'Gomez', 'Guilig', 'Ican', 'Ingalagala', 'Lareg-lareg', 'Lasip', 'Lepa', 'Lokeb Este', 'Lokeb Norte', 'Lokeb Sur', 'Lunec', 'Mabulitec', 'Malimpec', 'Manggan-Dampay', 'Nalsian Norte', 'Nalsian Sur', 'Nancapian', 'Nansangaan', 'Olea', 'Pacuan', 'Palapar Norte', 'Palapar Sur', 'Palong', 'Pamaranum', 'Pasima', 'Payar', 'Poblacion', 'Polong Norte', 'Polong Sur', 'Potiocan', 'San Julian', 'Tabo-Sili', 'Taloyan', 'Tambac', 'Tobor', 'Tolonguat', 'Tomling', 'Umando', 'Viado', 'Waig', 'Warey', 'Wawa', 'Wawandalat'],
      'Manaoag': ['Babasit', 'Baguinay', 'Baritao', 'Bisal', 'Bucao', 'Cabanbanan', 'Calaocan', 'Inamotan', 'Lelemaan', 'Licsi', 'Lipit Norte', 'Lipit Sur', 'Matulong', 'Mermer', 'Nalsian', 'Oraan East', 'Oraan West', 'Pantal', 'Pao', 'Parian', 'Poblacion', 'Pugaro', 'San Ramon', 'Santa Ines', 'Sapang', 'Tebuel'],
      'Mangaldan': ['Alitaya', 'Amansabina', 'Anolid', 'Banaoang', 'Bantayan', 'Bari', 'Bateng', 'Buenlag', 'David', 'Embarcadero', 'Gueguesangen', 'Guesang', 'Guiguilonen', 'Guilig', 'Inlambo', 'Lanas', 'Landas', 'Maasin', 'Macayug', 'Malabago', 'Navaluan', 'Nibaliw', 'Osiem', 'Palua', 'Poblacion', 'Pogo', 'Salaan', 'Salay', 'Talogtog', 'Tebag'],
      'Mangatarem': ['Andangin', 'Arellano Street (Poblacion)', 'Bantay', 'Bantocaling', 'Baracbac', 'Bogtong Bolo', 'Bogtong Bunao', 'Bogtong Centro', 'Bogtong Niog', 'Bogtong Silag', 'Buaya', 'Buenlag', 'Bueno', 'Bunagan', 'Bunlalacao', 'Burgos Street (Poblacion)', 'Cabaluyan 1st', 'Cabaluyan 2nd', 'Cabarabuan', 'Cabaruan', 'Cabayaoasan', 'Cabayugan', 'Cacaoiten', 'Calomboyan Norte', 'Calomboyan Sur', 'Calvo (Poblacion)', 'Casilagan', 'Catarataraan', 'Caturay Norte', 'Caturay Sur', 'Caviernesan', 'Dorongan Ketaket', 'Dorongan Linmansangan', 'Dorongan Punta', 'Dorongan Sawat', 'Dorongan Valerio', 'General Luna (Poblacion)', 'Historia', 'Lawak Langka', 'Linmansangan', 'Lopez (Poblacion)', 'Mabini (Poblacion)', 'Macarang', 'Malabobo', 'Malibong', 'Malunec (Original)', 'Maravilla (Poblacion)', 'Maravilla-Arellano Ext. (Poblacion)', 'Muelang', 'Naguilayan East', 'Naguilayan West', 'Nancasalan', 'Niog-Cabison-Bulaney', 'Olegario-Caoile (Poblacion)', 'Olo Cacamposan', 'Olo Cafabrosan', 'Olo Cagarlitan', 'Osmeña (Poblacion)', 'Pacalat', 'Pampano', 'Parian', 'Paul', 'Peania Pedania (Bedania)', 'Pogon-Aniat (with Sitio Pinera)', 'Pogon-Lomboy (Poblacion)', 'Ponglo-Baleg', 'Ponglo-Muelag', 'Quetegan (Pogon-Baleg)', 'Quezon (Poblacion)', 'Salavante', 'Sapang', 'Sonson Ongkit', 'Suaco', 'Tagac', 'Takipan', 'Talogtog', 'Tococ Barikir', 'Torre 1st', 'Torre 2nd', 'Torres Bugallon (Poblacion)', 'Umangan', 'Zamora (Poblacion)'],
      'Mapandan': ['Amanoaoac', 'Apaya', 'Aserda', 'Baloling', 'Coral', 'Golden', 'Jimenez', 'Lambayan', 'Luyan', 'Nilombot', 'Pias', 'Poblacion', 'Primicias', 'Santa Maria', 'Torres'],
      'Natividad': ['Barangobong', 'Batchelor East', 'Batchelor West', 'Burgos (formerly San Narciso)', 'Cacandungan', 'Calapugan', 'Canarem', 'Luna', 'Poblacion East', 'Poblacion West', 'Rizal', 'Salud', 'San Eugenio', 'San Macario Norte', 'San Macario Sur', 'San Maximo', 'San Miguel', 'Silag'],
      'Pozorrubio': ['Alipangpang', 'Amagbagan', 'Balacag', 'Banding', 'Bantugan', 'Batakil', 'Bobonan', 'Buneg', 'Cablong', 'Casanfernandoan', 'Castaño', 'Dilan', 'Don Benito', 'Haway', 'Imbalbalatong', 'Inoman', 'Laoac', 'Maambal', 'Malasin', 'Malokiat', 'Manaol', 'Nama', 'Nantangalan', 'Palacpalac', 'Palguyod', 'Poblacion I', 'Poblacion II', 'Poblacion III', 'Poblacion IV', 'Rosario', 'Sugcong', 'Talogtog', 'Tulnac', 'Villegas'],
      'Rosales': ['Acop', 'Bakit-Bakit', 'Balingcanaway', 'Cabalaoangan Norte', 'Cabalaoangan Sur', 'Calanutan (also known as Don Felix Coloma)', 'Camangaan', 'Capitan Tomas', 'Carmay East', 'Carmay West', 'Carmen East', 'Carmen West', 'Casanicolasan', 'Coliling', 'Don Antonio Village', 'Guiling', 'Palakipak', 'Pangaoan', 'Rabago', 'Rizal', 'Salvacion', 'San Angel', 'San Antonio', 'San Bartolome', 'San Isidro', 'San Luis', 'San Pedro East', 'San Pedro West', 'San Vicente', 'Station District', 'Tumana East', 'Tumana West', 'Zone I (Poblacion)', 'Zone II (Poblacion)', 'Zone III (Poblacion)', 'Zone IV (Poblacion)', 'Zone V (Poblacion)'],
      'San Carlos (City)': ['Abanon', 'Agdao', 'Anando', 'Ano', 'Antipangol', 'Aponit', 'Bacnar', 'Balaya', 'Balayong', 'Baldog', 'Balite Sur', 'Balococ', 'Bani', 'Bega', 'Bocboc', 'Bogaoan', 'Bolingit', 'Bolosan', 'Bonifacio (Poblacion)', 'Buenglat', 'Bugallon-Posadas Street (Poblacion)', 'Burgos-Padlan (Poblacion)', 'Cacaritan', 'Caingal', 'Calobaoan', 'Calomboyan', 'Caoayan-Kiling', 'Capataan', 'Cobol', 'Coliling', 'Cruz', 'Doyong', 'Gamata', 'Guelew', 'Ilang', 'Inerangan', 'Isla', 'Libas', 'Lilimasan', 'Longos', 'Lucban (Poblacion)', 'M. Soriano (Poblacion)', 'Mabalbalino', 'Mabini (Poblacion)', 'Magtaking', 'Malacañang', 'Maliwara', 'Mamarlao', 'Manzon', 'Matagdem', 'Mestizo Norte', 'Naguilayan', 'Nelintap', 'Padilla-Gomez (Poblacion)', 'Pagal', 'Paitan-Panoypoy', 'Palaming', 'Palaris (Poblacion)', 'Palospos', 'Pangalangan', 'Pangoloan', 'Pangpang', 'Parayao', 'Payapa', 'Payar', 'Perez Boulevard (Poblacion)', 'PNR Site (Poblacion)', 'Polo', 'Quezon Boulevard (Poblacion)', 'Quintong', 'Rizal Avenue (Poblacion)', 'Roxas Boulevard (Poblacion)', 'Salinap', 'San Juan', 'San Pedro-Taloy (San Pedro is Poblacion)', 'Sapinit', 'Supo', 'Talang', 'Tamayo', 'Tandang Sora (Poblacion)', 'Tandoc', 'Tarece', 'Tarectec', 'Tayambani', 'Tebag', 'Turac'],
      'San Fabian': ['Alacan', 'Ambalangan-Dalin', 'Angio', 'Anonang', 'Aramal', 'Bigbiga', 'Binday', 'Bolaoen', 'Bolasi', 'Cabaruan', 'Cayanga', 'Colisao', 'Gumot', 'Inmalog', 'Inmalog Norte', 'Lekep-Butao', 'Lipit-Tomeeng', 'Longos', 'Longos Proper', 'Longos-Amangonan-Parac-Parac Fabrica', 'Mabilao', 'Nibaliw Central', 'Nibaliw East', 'Nibaliw Magliba', 'Nibaliw Narvarte (also known as Nibaliw West Compound)', 'Nibaliw Vidal (also known as Nibaliw West Proper)', 'Palapad', 'Poblacion', 'Rabon', 'Sagud-Bahley', 'Sobol', 'Tempra-Guilig', 'Tiblong', 'Tocok'],
      'San Jacinto': ['Awai', 'Bagong Pag-asa', 'Bolo', 'Capaoay (Poblacion East)', 'Casibong', 'Guibel', 'Imelda (also known as Decrito)', 'Labney', 'Lobong', 'Macayug', 'Magsaysay (also known as Capay)', 'San Guillermo (Poblacion West)', 'San Jose', 'San Juan', 'San Roque', 'San Vicente', 'Santa Cruz', 'Santa Maria', 'Santo Tomas'],
      'San Manuel': ['Cabacaraan', 'Cabaritan', 'Flores', 'Guiset Norte (Poblacion)', 'Guiset Sur (Poblacion)', 'Lapalo', 'Nagsaag', 'Narra', 'San Antonio-Arzadon', 'San Bonifacio', 'San Juan', 'San Roque', 'San Vicente', 'Santo Domingo'],
      'San Nicolas': ['Bensican', 'Cabitnongan', 'Caboloan', 'Cacabugaoan', 'Calanutian', 'Calaocan', 'Camanggaan', 'Camindoroan', 'Casaratan', 'Dalumpinas', 'Fianza', 'Lungao', 'Malico', 'Malilion', 'Nagkaysa', 'Nining', 'Poblacion East', 'Poblacion West', 'Salingcob', 'Salpad', 'San Felipe East', 'San Felipe West', 'San Isidro (also known as Sta. Cruzan)', 'San Jose', 'San Rafael Centro', 'San Rafael East', 'San Rafael West', 'San Roque', 'Santa Maria East', 'Santa Maria West', 'Santo Tomas', 'Siblot', 'Sobol'],
      'San Quintin': ['Alac', 'Baligayan', 'Bantog', 'Bolintaguen', 'Cabalaoangan', 'Cabangaran', 'Calomboyan', 'Carayacan', 'Casantamarian', 'Gonzalo', 'Labuan', 'Lagasit', 'Lumayao', 'Mabini', 'Mantacdang', 'Nangapugan', 'Poblacion Zone I', 'Poblacion Zone II', 'Poblacion Zone III', 'San Pedro', 'Ungib'],
      'Santa Barbara': ['Alibago', 'Balingueo', 'Banaoang', 'Banzal', 'Botao', 'Cablong', 'Carusocan', 'Dalongue', 'Erfe', 'Gueguesangen', 'Leet', 'Malanay', 'Maningding', 'Maronong', 'Maticmatic', 'Minien East', 'Minien West', 'Nilombot', 'Patayac', 'Payas', 'Poblacion Norte', 'Poblacion Sur', 'Primicias (also known as Ventinilla West)', 'Sapang', 'Sonquil', 'Tebag East', 'Tebag West', 'Tuliao', 'Ventinilla (also known as Ventinilla East)'],
      'Santa Maria': ['Bal-loy', 'Bantog', 'Caboluan', 'Cal-litang', 'Capandanan', 'Cauplasan', 'Dalayap', 'Libsong', 'Namagbagan', 'Paitan', 'Pataquid', 'Pilar', 'Poblacion East', 'Poblacion West', 'Pugot', 'Samon', 'San Alejandro', 'San Mariano', 'San Pablo', 'San Patricio', 'San Vicente', 'Santa Cruz', 'Santa Rosa'],
      'Santo Tomas': ['La Luna', 'Poblacion East', 'Poblacion West', 'Salvacion', 'San Agustin', 'San Antonio', 'San Jose', 'San Marcos', 'Santo Domingo', 'Santo Niño'],
      'Sison': ['Agat', 'Alibeng', 'Amagbagan', 'Artacho', 'Asan Norte', 'Asan Sur', 'Bantay Insik', 'Bila', 'Binmeckeg', 'Bulaoen East', 'Bulaoen West', 'Cabaritan', 'Calunetan', 'Camangaan', 'Cauringan', 'Dungon', 'Esperanza', 'Inmalog', 'Killo', 'Labayug', 'Paldit', 'Pindangan', 'Pinmilapil', 'Poblacion Central', 'Poblacion Norte', 'Poblacion Sur', 'Sagunto', 'Tara-tara'],
      'Sual': ['Baquioen', 'Baybay Norte', 'Baybay Sur', 'Bolaoen', 'Cabalitian', 'Calumbuyan', 'Camagsingalan', 'Caoayan', 'Capantolan', 'Macaycayawan', 'Paitan East', 'Paitan West', 'Pangascasan', 'Poblacion', 'Santo Domingo', 'Seselangen', 'Sioasio East', 'Sioasio West', 'Victoria'],
      'Tayug': ['Agno', 'Amistad', 'Barangay A (Poblacion)', 'Barangay B (Poblacion)', 'Barangay C (Poblacion)', 'Barangay D (Poblacion)', 'Barangobong', 'Carriedo', 'C. Lichauco', 'Evangelista', 'Guzon', 'Lawak', 'Legaspi', 'Libertad', 'Magallanes', 'Panganiban', 'Saleng', 'Santo Domingo', 'Toketec', 'Trenchera', 'Zamora'],
      'Umingan': ['Abot Molina', 'Alo-o', 'Amaronan', 'Annam', 'Bantug', 'Baracbac', 'Barat', 'Buenavista', 'Cabalitian', 'Cabangaran', 'Cabaruan', 'Cabatuan', 'Cadiz', 'Calitlitan', 'Capas', 'Carayungan Sur', 'Carosalesan', 'Casilan', 'Caurdanetaan', 'Concepcion', 'Decreto', 'Del Rosario', 'Diaz', 'Diket', 'Don Justo Abalos', 'Don Montano', 'Esperanza', 'Evangelista', 'Flores', 'Fulgosino', 'Gonzales', 'La Paz', 'Labuan', 'Lauren', 'Lubong', 'Luna Este', 'Luna Weste', 'Mantacdang', 'Maseil-seil', 'Nampalcan', 'Nancalabasaan', 'Pangangaan', 'Papallasen', 'Pemienta', 'Poblacion East', 'Poblacion West', 'Prado', 'Resurreccion', 'Ricos', 'San Andres', 'San Juan', 'San Leon', 'San Pablo', 'San Vicente', 'Santa Maria', 'Santa Rosa', 'Sinabaan', 'Tanggal Sawang'],
      'Urbiztondo': ['Angatel', 'Balangay', 'Batangcaoa', 'Baug', 'Bayaoas', 'Bituag', 'Camambugan', 'Dalanguiring', 'Duplac', 'Galarin', 'Gueteb', 'Malaca', 'Malayo', 'Malibong', 'Pasibi East', 'Pasibi West', 'Pisuac', 'Poblacion', 'Real', 'Salavante', 'Sawat'],
      'Urdaneta (City)': ['Anonas', 'Bactad East', 'Bayaoas', 'Bolaoen', 'Cabaruan', 'Cabuloan', 'Camanang', 'Camantiles', 'Casantaan', 'Catablan', 'Cayambanan', 'Consolacion', 'Dilan Paurido', 'Labit Proper', 'Labit West', 'Mabanogbog', 'Macalong', 'Nancalobasaan', 'Nancamaliran East', 'Nancamaliran West', 'Nancayasan', 'Oltama', 'Palina East', 'Palina West', 'Pedro T. Orata (also referred to as Bactad Proper)', 'Pinmaludpod', 'Poblacion', 'San Jose', 'San Vicente', 'Santa Lucia', 'Santo Domingo', 'Sugcong', 'Tiposu', 'Tulong'],
      'Villasis': ['Amamperez', 'Bacag', 'Barangobong', 'Barraca', 'Capulaan', 'Caramutan', 'La Paz', 'Labit', 'Lipay', 'Lomboy', 'Piaz (Plaza)', 'Puelay', 'San Blas', 'San Nicolas', 'Tombod', 'Unzad', 'Zone I (Poblacion)', 'Zone II (Poblacion)', 'Zone III (Poblacion)', 'Zone IV (Poblacion)', 'Zone V (Poblacion)']
    }
  }
};

// Get all provinces
export const getProvinces = () => {
  return Object.keys(addressData).sort();
};

// Get municipalities/cities for a specific province
export const getMunicipalities = (province) => {
  if (!province || !addressData[province]) return [];
  return Object.keys(addressData[province].municipalities).sort();
};

// Get barangays for a specific municipality in a province
export const getBarangays = (province, municipality) => {
  if (!province || !municipality || !addressData[province]) return [];
  
  const municipalities = addressData[province].municipalities;
  if (!municipalities[municipality]) return [];
  
  return municipalities[municipality].sort();
};

// Validate address selection
export const validateAddress = (province, municipality, barangay) => {
  if (!province) return { valid: false, message: 'Please select a province' };
  if (!municipality) return { valid: false, message: 'Please select a municipality/city' };
  if (!barangay) return { valid: false, message: 'Please select a barangay' };
  
  const barangays = getBarangays(province, municipality);
  if (!barangays.includes(barangay)) {
    return { valid: false, message: 'Invalid barangay selection' };
  }
  
  return { valid: true, message: '' };
};

// Format complete address
export const formatAddress = (province, municipality, barangay, country = 'Philippines') => {
  const parts = [barangay, municipality, province, country].filter(part => part && part.trim());
  return parts.join(', ');
};

// Parse existing address string back to components
export const parseAddressString = (addressString) => {
  if (!addressString) return { province: '', municipality: '', barangay: '', country: 'Philippines' };
  
  const parts = addressString.split(',').map(part => part.trim());
  
  // Try to match with known provinces
  const provinces = getProvinces();
  let province = '';
  let municipality = '';
  let barangay = '';
  let country = 'Philippines';
  
  // Find province in the address parts
  for (let i = parts.length - 1; i >= 0; i--) {
    if (provinces.includes(parts[i])) {
      province = parts[i];
      break;
    }
  }
  
  if (province) {
    // Try to find municipality
    const municipalities = getMunicipalities(province);
    for (let i = 0; i < parts.length; i++) {
      if (municipalities.includes(parts[i])) {
        municipality = parts[i];
        break;
      }
    }
    
    if (municipality) {
      // Try to find barangay
      const barangays = getBarangays(province, municipality);
      for (let i = 0; i < parts.length; i++) {
        if (barangays.includes(parts[i])) {
          barangay = parts[i];
          break;
        }
      }
    }
  }
  
  // If we couldn't parse properly, return the parts as-is
  if (!province && parts.length >= 3) {
    barangay = parts[0] || '';
    municipality = parts[1] || '';
    province = parts[2] || '';
    country = parts[3] || 'Philippines';
  }
  
  return { province, municipality, barangay, country };
};

// Check if a province is in Region 1
export const isRegion1Province = (province) => {
  const region1Provinces = getProvinces();
  return region1Provinces.includes(province);
};

// Get address suggestions based on partial input
export const getAddressSuggestions = (type, province, municipality, query) => {
  if (!query || query.length < 2) return [];
  
  const lowerQuery = query.toLowerCase();
  
  switch (type) {
    case 'province':
      return getProvinces().filter(p => p.toLowerCase().includes(lowerQuery));
    
    case 'municipality':
      if (!province) return [];
      return getMunicipalities(province).filter(m => m.toLowerCase().includes(lowerQuery));
    
    case 'barangay':
      if (!province || !municipality) return [];
      return getBarangays(province, municipality).filter(b => b.toLowerCase().includes(lowerQuery));
    
    default:
      return [];
  }
};

export default {
  getProvinces,
  getMunicipalities,
  getBarangays,
  validateAddress,
  formatAddress,
  parseAddressString,
  isRegion1Province,
  getAddressSuggestions
};