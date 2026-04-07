// pages/ChildProfiles.jsx - Child Profiles Management Page
import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { PhilippineAddressService } from '../utils/address';
import { 
  FaChild,
  FaEdit,
  FaTrash,
  FaPlus,
  FaExclamationTriangle,
  FaCheckCircle
} from 'react-icons/fa';

// Child Profile Form Component
const ChildProfileForm = ({ child, onSave, onClose }) => {
  // Helper function to parse name from "Last, First Middle" format
  const parseName = (nameString) => {
    if (!nameString) return { last_name: '', first_name: '', middle_initial: '' };
    
    // Try to parse "Last, First Middle" format
    if (nameString.includes(',')) {
      const parts = nameString.split(',').map(part => part.trim());
      const lastName = parts[0] || '';
      const firstMiddle = parts[1] || '';
      
      // Split first and middle name
      const firstMiddleParts = firstMiddle.split(' ').filter(part => part.trim());
      const firstName = firstMiddleParts[0] || '';
      const middleInitial = firstMiddleParts.slice(1).join(' ').trim() || '';
      
      return { last_name: lastName, first_name: firstName, middle_initial: middleInitial };
    }
    
    // If no comma, try to parse as "First Middle Last" or "First Last"
    const parts = nameString.split(' ').filter(part => part.trim());
    if (parts.length >= 2) {
      const lastName = parts[parts.length - 1];
      const firstName = parts[0];
      const middleInitial = parts.slice(1, parts.length - 1).join(' ').trim();
      return { last_name: lastName, first_name: firstName, middle_initial: middleInitial };
    }
    
    // If only one part, assume it's the last name
    return { last_name: nameString, first_name: '', middle_initial: '' };
  };

  // Helper function to concatenate name fields into "Last, First Middle" format
  const concatenateName = (lastName, firstName, middleInitial) => {
    const parts = [];
    if (lastName) parts.push(lastName);
    if (firstName || middleInitial) {
      const firstMiddle = [firstName, middleInitial].filter(part => part && part.trim()).join(' ');
      if (firstMiddle) parts.push(firstMiddle);
    }
    return parts.join(', ') || '';
  };

  // Parse existing name if editing
  const parsedName = child?.name ? parseName(child.name) : { last_name: '', first_name: '', middle_initial: '' };

  // Define standard religion options
  const standardReligionOptions = [
    'Roman Catholic', 'Iglesia ni Cristo', 'Philippine Independent Church',
    'Seventh-day Adventist', 'Baptist', 'Methodist', 'Presbyterian',
    'United Church of Christ in the Philippines', 'Jehovah\'s Witnesses',
    'Mormon (LDS)', 'Islam', 'Buddhism', 'Hinduism', 'Judaism',
    'Sikhism', 'Bahá\'í', 'Atheist', 'Agnostic'
  ];

  // Check if existing religion is a custom value
  const religionValue = child?.religion || '';
  let finalReligion = religionValue;
  let initialCustomReligion = '';
  if (religionValue && !standardReligionOptions.includes(religionValue) && religionValue !== 'Unspecified') {
    initialCustomReligion = religionValue;
    finalReligion = 'Other';
  }

  const [formData, setFormData] = useState({
    name: child?.name || '',
    last_name: parsedName.last_name,
    first_name: parsedName.first_name,
    middle_initial: parsedName.middle_initial,
    age: child?.age || '',
    sex: child?.sex || '',
    date_of_birth: child?.date_of_birth ? new Date(child.date_of_birth).toISOString().split('T')[0] : '',
    place_of_birth: child?.place_of_birth || '',
    nationality: child?.nationality || 'Filipino',
    religion: finalReligion,
    address: child?.address || '',
    educational_attainment: child?.educational_attainment || '',
    purpose_of_examination: child?.purpose_of_examination || 'Initial Assessment',
  });

  // Initialize custom religion if editing with custom value
  const [customReligion, setCustomReligion] = useState(initialCustomReligion);
  
  // Address fields for structured address selection
  const [addressFields, setAddressFields] = useState({
    barangay: '',
    municipality: '',
    province: '',
    country: 'Philippines'
  });
  
  // Available options for address dropdowns
  const [availableProvinces, setAvailableProvinces] = useState([]);
  const [availableMunicipalities, setAvailableMunicipalities] = useState([]);
  const [availableBarangays, setAvailableBarangays] = useState([]);
  
  // Place of birth address fields
  const [placeOfBirthFields, setPlaceOfBirthFields] = useState({
    barangay: '',
    municipality: '',
    province: '',
    country: 'Philippines'
  });
  
  // Available options for place of birth dropdowns
  const [availablePOBProvinces, setAvailablePOBProvinces] = useState([]);
  const [availablePOBMunicipalities, setAvailablePOBMunicipalities] = useState([]);
  const [availablePOBBarangays, setAvailablePOBBarangays] = useState([]);
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [showPlaceOfBirthDropdown, setShowPlaceOfBirthDropdown] = useState(false);

  // Helper function to parse existing address into atomic fields
  const parseAddress = async (addressString) => {
    if (!addressString) return { barangay: '', municipality: '', province: '', country: 'Philippines' };
    
    const parts = addressString.split(',').map(part => part.trim());
    
    // Try to match with known provinces
    const provinces = await PhilippineAddressService.getProvinces();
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
      const municipalities = await PhilippineAddressService.getMunicipalities(province);
      for (let i = 0; i < parts.length; i++) {
        if (municipalities.includes(parts[i])) {
          municipality = parts[i];
          break;
        }
      }
      
      if (municipality) {
        // Try to find barangay
        const barangays = await PhilippineAddressService.getBarangays(province, municipality);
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

  // Helper function to concatenate atomic address fields
  const concatenateAddress = (addressFields) => {
    const { barangay, municipality, province } = addressFields;
    const parts = [barangay, municipality, province, 'Philippines'].filter(part => part && part.trim());
    return parts.join(', ');
  };

  // Helper function to concatenate place of birth address fields
  const concatenatePlaceOfBirth = (placeOfBirthFields) => {
    const { barangay, municipality, province } = placeOfBirthFields;
    const parts = [barangay, municipality, province, 'Philippines'].filter(part => part && part.trim());
    return parts.join(', ');
  };

  // Function to calculate age from date of birth
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return '';
    
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age >= 0 ? age : '';
  };

  // Load provinces and parse existing address on mount
  useEffect(() => {
    const initializeAddress = async () => {
      try {
        setLoadingAddresses(true);
        const provinces = await PhilippineAddressService.getProvinces();
        setAvailableProvinces(provinces);
        setAvailablePOBProvinces(provinces);
        
        // If editing a child, parse existing address
        if (child?.address) {
          const parsed = await parseAddress(child.address);
          setAddressFields(parsed);
          
          // Load municipalities and barangays if province/municipality is set
          if (parsed.province) {
            const municipalities = await PhilippineAddressService.getMunicipalities(parsed.province);
            setAvailableMunicipalities(municipalities);
            
            if (parsed.municipality) {
              const barangays = await PhilippineAddressService.getBarangays(parsed.province, parsed.municipality);
              setAvailableBarangays(barangays);
            }
          }
        }
        
        // Parse existing place of birth
        if (child?.place_of_birth) {
          const parsedPOB = await parseAddress(child.place_of_birth);
          setPlaceOfBirthFields(parsedPOB);
          
          // Load municipalities and barangays for place of birth if province/municipality is set
          if (parsedPOB.province) {
            const municipalities = await PhilippineAddressService.getMunicipalities(parsedPOB.province);
            setAvailablePOBMunicipalities(municipalities);
            
            if (parsedPOB.municipality) {
              const barangays = await PhilippineAddressService.getBarangays(parsedPOB.province, parsedPOB.municipality);
              setAvailablePOBBarangays(barangays);
            }
          }
        }
      } catch (error) {
        console.error('Error initializing address:', error);
      } finally {
        setLoadingAddresses(false);
      }
    };
    
    initializeAddress();
  }, [child]);

  // Auto-calculate age when date_of_birth changes
  useEffect(() => {
    if (formData.date_of_birth) {
      const calculatedAge = calculateAge(formData.date_of_birth);
      setFormData(prev => ({ ...prev, age: calculatedAge }));
    } else {
      setFormData(prev => ({ ...prev, age: '' }));
    }
  }, [formData.date_of_birth]);

  // Update address when addressFields change
  useEffect(() => {
    const concatenated = concatenateAddress(addressFields);
    setFormData(prev => ({ ...prev, address: concatenated }));
  }, [addressFields]);

  // Update place of birth when placeOfBirthFields change
  useEffect(() => {
    const concatenated = concatenatePlaceOfBirth(placeOfBirthFields);
    setFormData(prev => ({ ...prev, place_of_birth: concatenated }));
  }, [placeOfBirthFields]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showAddressDropdown && !event.target.closest('[data-address-dropdown]')) {
        setShowAddressDropdown(false);
      }
      if (showPlaceOfBirthDropdown && !event.target.closest('[data-place-of-birth-dropdown]')) {
        setShowPlaceOfBirthDropdown(false);
      }
    };

    if (showAddressDropdown || showPlaceOfBirthDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showAddressDropdown, showPlaceOfBirthDropdown]);

  // Load barangays when dropdown opens and municipality is selected
  useEffect(() => {
    const loadBarangaysIfNeeded = async () => {
      if (showAddressDropdown && addressFields.province && addressFields.municipality && availableBarangays.length === 0) {
        const barangays = await PhilippineAddressService.getBarangays(addressFields.province, addressFields.municipality);
        setAvailableBarangays(barangays);
      }
    };
    loadBarangaysIfNeeded();
  }, [showAddressDropdown, addressFields.province, addressFields.municipality]);

  // Load barangays for place of birth when dropdown opens and municipality is selected
  useEffect(() => {
    const loadPOBBarangaysIfNeeded = async () => {
      if (showPlaceOfBirthDropdown && placeOfBirthFields.province && placeOfBirthFields.municipality && availablePOBBarangays.length === 0) {
        const barangays = await PhilippineAddressService.getBarangays(placeOfBirthFields.province, placeOfBirthFields.municipality);
        setAvailablePOBBarangays(barangays);
      }
    };
    loadPOBBarangaysIfNeeded();
  }, [showPlaceOfBirthDropdown, placeOfBirthFields.province, placeOfBirthFields.municipality]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedFormData = { ...formData, [name]: value };
    
    // If name fields change, update the concatenated name
    if (name === 'last_name' || name === 'first_name' || name === 'middle_initial') {
      updatedFormData.name = concatenateName(
        name === 'last_name' ? value : formData.last_name,
        name === 'first_name' ? value : formData.first_name,
        name === 'middle_initial' ? value : formData.middle_initial
      );
    }
    
    // Handle "Other" option for religion
    if (name === 'religion') {
      if (value === 'Other') {
        // Keep dropdown as "Other" - the custom value will be used on submit
      } else {
        // If changing away from "Other", clear the custom value
        if (formData.religion === 'Other' && value !== 'Other') {
          setCustomReligion('');
        }
      }
    }
    
    setFormData(updatedFormData);
  };

  // Handle custom "Other" input changes
  const handleCustomInputChange = (field, value) => {
    if (field === 'religion') {
      setCustomReligion(value);
      // Keep dropdown as "Other" - the custom value will be used on submit
    }
  };

  const handleAddressFieldChange = async (e) => {
    const name = e.target?.name || e.name;
    const value = e.target?.value || e.value;
    const updatedAddressFields = {
      ...addressFields,
      [name]: value
    };
    setAddressFields(updatedAddressFields);
    
    // Update dependent dropdowns based on selection
    if (name === 'province') {
      const municipalities = await PhilippineAddressService.getMunicipalities(value);
      setAvailableMunicipalities(municipalities);
      setAvailableBarangays([]);
      // Reset municipality and barangay when province changes
      updatedAddressFields.municipality = '';
      updatedAddressFields.barangay = '';
      setAddressFields(updatedAddressFields);
    } else if (name === 'municipality') {
      const barangays = await PhilippineAddressService.getBarangays(updatedAddressFields.province, value);
      setAvailableBarangays(barangays);
      // Reset barangay when municipality changes
      updatedAddressFields.barangay = '';
      setAddressFields(updatedAddressFields);
    }
  };

  const handlePlaceOfBirthFieldChange = async (e) => {
    const name = e.target?.name || e.name;
    const value = e.target?.value || e.value;
    const updatedPlaceOfBirthFields = {
      ...placeOfBirthFields,
      [name]: value
    };
    setPlaceOfBirthFields(updatedPlaceOfBirthFields);
    
    // Update dependent dropdowns based on selection
    if (name === 'province') {
      const municipalities = await PhilippineAddressService.getMunicipalities(value);
      setAvailablePOBMunicipalities(municipalities);
      setAvailablePOBBarangays([]);
      // Reset municipality and barangay when province changes
      updatedPlaceOfBirthFields.municipality = '';
      updatedPlaceOfBirthFields.barangay = '';
      setPlaceOfBirthFields(updatedPlaceOfBirthFields);
    } else if (name === 'municipality') {
      const barangays = await PhilippineAddressService.getBarangays(updatedPlaceOfBirthFields.province, value);
      setAvailablePOBBarangays(barangays);
      // Reset barangay when municipality changes
      updatedPlaceOfBirthFields.barangay = '';
      setPlaceOfBirthFields(updatedPlaceOfBirthFields);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      // Age is already calculated automatically via useEffect
      // Just ensure we have a valid age value
      const finalAge = formData.date_of_birth ? calculateAge(formData.date_of_birth) : (formData.age || 0);

      // Concatenate name fields into "Last, First Middle" format
      const fullName = concatenateName(
        formData.last_name,
        formData.first_name,
        formData.middle_initial
      );

      // Prepare data for save (exclude separate name fields)
      const { last_name, first_name, middle_initial, ...restFormData } = formData;

      // Use custom values if "Other" is selected, otherwise use the selected value
      const finalReligion = (restFormData.religion === 'Other' && customReligion) ? customReligion : restFormData.religion;

      const childData = {
        ...restFormData,
        name: fullName, // Use concatenated name for database
        age: finalAge || 0,
        sex: formData.sex || 'Unspecified',
        civil_status: 'Unspecified', // Children typically don't have civil status
        nationality: formData.nationality || 'Filipino',
        religion: finalReligion || 'Unspecified',
        occupation: 'Student', // Default for children
        address: formData.address || 'Unspecified',
        educational_attainment: formData.educational_attainment || 'Unspecified',
        purpose_of_examination: formData.purpose_of_examination || 'Initial Assessment',
        date_of_examination: new Date().toISOString().split('T')[0],
      };

      await onSave(childData);
    } catch (err) {
      setError(err.message || 'Failed to save child profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <FaChild className="me-2" />
              {child ? 'Edit Child Profile' : 'Add Child Profile'}
            </h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && (
                <div className="alert alert-danger">
                  <FaExclamationTriangle className="me-2" />
                  {error}
                </div>
              )}

              <div className="row">
                <div className="col-md-4 mb-3">
                  <label htmlFor="childLastName" className="form-label">Last Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="childLastName"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    required
                    placeholder="Last Name"
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="childFirstName" className="form-label">First Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="childFirstName"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    required
                    placeholder="First Name"
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="childMiddleInitial" className="form-label">Middle Initial</label>
                  <input
                    type="text"
                    className="form-control"
                    id="childMiddleInitial"
                    name="middle_initial"
                    value={formData.middle_initial}
                    onChange={handleChange}
                    placeholder="Middle Initial"
                    maxLength="50"
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="childDateOfBirth" className="form-label">Date of Birth *</label>
                  <input
                    type="date"
                    className="form-control"
                    id="childDateOfBirth"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    max={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="childAge" className="form-label">Age</label>
                  <input
                    type="number"
                    className="form-control"
                    id="childAge"
                    name="age"
                    value={formData.age || ''}
                    readOnly
                    disabled
                    style={{ backgroundColor: '#e9ecef', cursor: 'not-allowed' }}
                    placeholder={formData.date_of_birth ? "Auto-calculated from date of birth" : "Enter date of birth first"}
                  />
                  <small className="text-muted">Age is automatically calculated from date of birth</small>
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="childSex" className="form-label">Sex *</label>
                  <select
                    className="form-select"
                    id="childSex"
                    name="sex"
                    value={formData.sex}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="childNationality" className="form-label">Nationality</label>
                  <input
                    type="text"
                    className="form-control"
                    id="childNationality"
                    name="nationality"
                    value={formData.nationality}
                    onChange={handleChange}
                    placeholder="Filipino"
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="childReligion" className="form-label">Religion</label>
                  <select
                    className="form-select"
                    id="childReligion"
                    name="religion"
                    value={formData.religion}
                    onChange={handleChange}
                  >
                    <option value="">Select Religion</option>
                    <option value="Roman Catholic">Roman Catholic</option>
                    <option value="Iglesia ni Cristo">Iglesia ni Cristo</option>
                    <option value="Philippine Independent Church">Philippine Independent Church</option>
                    <option value="Seventh-day Adventist">Seventh-day Adventist</option>
                    <option value="Baptist">Baptist</option>
                    <option value="Methodist">Methodist</option>
                    <option value="Presbyterian">Presbyterian</option>
                    <option value="United Church of Christ in the Philippines">United Church of Christ in the Philippines</option>
                    <option value="Jehovah's Witnesses">Jehovah's Witnesses</option>
                    <option value="Mormon (LDS)">Mormon (LDS)</option>
                    <option value="Islam">Islam</option>
                    <option value="Buddhism">Buddhism</option>
                    <option value="Hinduism">Hinduism</option>
                    <option value="Judaism">Judaism</option>
                    <option value="Sikhism">Sikhism</option>
                    <option value="Bahá'í">Bahá'í</option>
                    <option value="Atheist">Atheist</option>
                    <option value="Agnostic">Agnostic</option>
                    <option value="Other">Other</option>
                  </select>
                  {formData.religion === 'Other' && (
                    <input
                      type="text"
                      className="form-control mt-2"
                      placeholder="Please specify religion"
                      value={customReligion}
                      onChange={(e) => handleCustomInputChange('religion', e.target.value)}
                      required
                    />
                  )}
                </div>

                <div className="col-md-6 mb-3">
                  <label htmlFor="childEducationalAttainment" className="form-label">Educational Attainment</label>
                  <select
                    className="form-select"
                    id="childEducationalAttainment"
                    name="educational_attainment"
                    value={formData.educational_attainment}
                    onChange={handleChange}
                  >
                    <option value="Unspecified">Select...</option>
                    <option value="Preschool">Preschool</option>
                    <option value="Elementary">Elementary</option>
                    <option value="Junior High School">Junior High School</option>
                    <option value="Senior High School">Senior High School</option>
                  </select>
                </div>

                <div className="col-md-12 mb-3">
                  <label htmlFor="childPlaceOfBirth" className="form-label">Place of Birth</label>
                  {loadingAddresses ? (
                    <div className="text-muted">Loading address options...</div>
                  ) : (
                    <div style={{ position: 'relative' }} data-place-of-birth-dropdown>
                      {/* Place of Birth Input Field */}
                  <input
                    type="text"
                    className="form-control"
                        placeholder="Province, City, Barangay"
                        value={formData.place_of_birth || ''}
                        readOnly
                        onClick={() => setShowPlaceOfBirthDropdown(!showPlaceOfBirthDropdown)}
                        style={{
                          cursor: 'pointer',
                          backgroundColor: 'white',
                          paddingRight: '40px',
                          fontSize: '16px'
                        }}
                  />
                      <span
                        style={{
                          position: 'absolute',
                          right: '15px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          pointerEvents: 'none',
                          fontSize: '12px',
                          color: '#6c757d'
                        }}
                      >
                        ▼
                      </span>

                      {/* Place of Birth Selection Dropdown */}
                      {showPlaceOfBirthDropdown && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            backgroundColor: 'white',
                            border: '1px solid #ddd',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                            zIndex: 1000,
                            maxHeight: '400px',
                            overflow: 'auto',
                            marginTop: '5px'
                          }}
                        >
                          {/* Table Header */}
                          {!placeOfBirthFields.province ? (
                            <div
                              style={{
                                padding: '12px 16px',
                                backgroundColor: '#f8f9fa',
                                borderBottom: '2px solid #dee2e6',
                                fontWeight: '600',
                                fontSize: '14px',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <span style={{ color: '#dc3545', textDecoration: 'underline', cursor: 'pointer' }}>Province</span>
                            </div>
                          ) : !placeOfBirthFields.municipality ? (
                            <div
                              style={{
                                padding: '12px 16px',
                                backgroundColor: '#f8f9fa',
                                borderBottom: '2px solid #dee2e6',
                                fontWeight: '600',
                                fontSize: '14px',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <span style={{ color: '#dc3545', textDecoration: 'underline', cursor: 'pointer' }}>City</span>
                              <span
                                onClick={() => {
                                  setPlaceOfBirthFields({ ...placeOfBirthFields, province: '', municipality: '', barangay: '' });
                                  setAvailablePOBMunicipalities([]);
                                  setAvailablePOBBarangays([]);
                                }}
                                style={{
                                  cursor: 'pointer',
                                  color: '#6c757d',
                                  fontSize: '12px',
                                  fontWeight: 'normal'
                                }}
                              >
                                ← Back to Provinces
                              </span>
                            </div>
                          ) : (
                            <div
                              style={{
                                padding: '12px 16px',
                                backgroundColor: '#f8f9fa',
                                borderBottom: '2px solid #dee2e6',
                                fontWeight: '600',
                                fontSize: '14px',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <span style={{ color: '#dc3545', textDecoration: 'underline', cursor: 'pointer' }}>Barangay</span>
                              <span
                                onClick={() => {
                                  setPlaceOfBirthFields({ ...placeOfBirthFields, municipality: '', barangay: '' });
                                  setAvailablePOBBarangays([]);
                                }}
                                style={{
                                  cursor: 'pointer',
                                  color: '#6c757d',
                                  fontSize: '12px',
                                  fontWeight: 'normal'
                                }}
                              >
                                ← Back to Cities
                              </span>
                            </div>
                          )}

                          {/* Place of Birth Selection Content */}
                          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            {/* Province Selection */}
                            {!placeOfBirthFields.province ? (
                              <div>
                                {availablePOBProvinces.map(province => (
                                  <div
                                    key={province}
                                    onClick={() => {
                                      handlePlaceOfBirthFieldChange({ name: 'province', value: province });
                                    }}
                                    style={{
                                      padding: '10px 16px',
                                      cursor: 'pointer',
                                      borderBottom: '1px solid #eee',
                                      transition: 'background-color 0.2s',
                                      textAlign: 'left'
                                    }}
                                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                                    onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                                  >
                                    <span style={{ fontWeight: '500' }}>{province}</span>
                                  </div>
                                ))}
                        </div>
                            ) : !placeOfBirthFields.municipality ? (
                              // Municipality Selection - Don't show selected province
                              <div>
                                {availablePOBMunicipalities.map(municipality => (
                                  <div
                                    key={municipality}
                                    onClick={() => {
                                      handlePlaceOfBirthFieldChange({ name: 'municipality', value: municipality });
                                    }}
                                    style={{
                                      padding: '10px 16px',
                                      cursor: 'pointer',
                                      borderBottom: '1px solid #eee',
                                      transition: 'background-color 0.2s',
                                      textAlign: 'left'
                                    }}
                                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                                    onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                                  >
                                    <span style={{ fontWeight: '500' }}>{municipality}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              // Barangay Selection - Don't show selected city (also shows when barangay is already selected)
                              <div>
                                {availablePOBBarangays.map(barangay => (
                                  <div
                                    key={barangay}
                                    onClick={async () => {
                                      await handlePlaceOfBirthFieldChange({ name: 'barangay', value: barangay });
                                      // Auto-close after selecting barangay
                                      setTimeout(() => {
                                        setShowPlaceOfBirthDropdown(false);
                                      }, 100);
                                    }}
                                    style={{
                                      padding: '10px 16px',
                                      cursor: 'pointer',
                                      borderBottom: '1px solid #eee',
                                      transition: 'background-color 0.2s',
                                      textAlign: 'left',
                                      backgroundColor: placeOfBirthFields.barangay === barangay ? '#e7f3ff' : 'white'
                                    }}
                                    onMouseEnter={(e) => {
                                      if (placeOfBirthFields.barangay !== barangay) {
                                        e.target.style.backgroundColor = '#f0f0f0';
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      if (placeOfBirthFields.barangay !== barangay) {
                                        e.target.style.backgroundColor = 'white';
                                      } else {
                                        e.target.style.backgroundColor = '#e7f3ff';
                                      }
                                    }}
                                  >
                                    <span style={{ fontWeight: '500' }}>{barangay}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="col-md-12 mb-3">
                  <label className="form-label">Address *</label>
                  {loadingAddresses ? (
                    <div className="text-muted">Loading address options...</div>
                  ) : (
                    <div style={{ position: 'relative' }} data-address-dropdown>
                      {/* Address Input Field */}
                          <input
                            type="text"
                            className="form-control"
                        placeholder="Province, City, Barangay"
                        value={formData.address || ''}
                        readOnly
                        onClick={() => setShowAddressDropdown(!showAddressDropdown)}
                        required
                        style={{
                          cursor: 'pointer',
                          backgroundColor: 'white',
                          paddingRight: '40px',
                          fontSize: '16px'
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          right: '15px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          pointerEvents: 'none',
                          fontSize: '12px',
                          color: '#6c757d'
                        }}
                      >
                        ▼
                      </span>

                      {/* Address Selection Dropdown */}
                      {showAddressDropdown && (
                        <div
                          style={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            backgroundColor: 'white',
                            border: '1px solid #ddd',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                            zIndex: 1000,
                            maxHeight: '400px',
                            overflow: 'auto',
                            marginTop: '5px'
                          }}
                        >
                          {/* Table Header */}
                          {!addressFields.province ? (
                            <div
                              style={{
                                padding: '12px 16px',
                                backgroundColor: '#f8f9fa',
                                borderBottom: '2px solid #dee2e6',
                                fontWeight: '600',
                                fontSize: '14px',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <span style={{ color: '#dc3545', textDecoration: 'underline', cursor: 'pointer' }}>Province</span>
                            </div>
                          ) : !addressFields.municipality ? (
                            <div
                              style={{
                                padding: '12px 16px',
                                backgroundColor: '#f8f9fa',
                                borderBottom: '2px solid #dee2e6',
                                fontWeight: '600',
                                fontSize: '14px',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <span style={{ color: '#dc3545', textDecoration: 'underline', cursor: 'pointer' }}>City</span>
                              <span
                                onClick={() => {
                                  setAddressFields({ ...addressFields, province: '', municipality: '', barangay: '' });
                                  setAvailableMunicipalities([]);
                                  setAvailableBarangays([]);
                                }}
                                style={{
                                  cursor: 'pointer',
                                  color: '#6c757d',
                                  fontSize: '12px',
                                  fontWeight: 'normal'
                                }}
                              >
                                ← Back to Provinces
                              </span>
                            </div>
                          ) : (
                            <div
                              style={{
                                padding: '12px 16px',
                                backgroundColor: '#f8f9fa',
                                borderBottom: '2px solid #dee2e6',
                                fontWeight: '600',
                                fontSize: '14px',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <span style={{ color: '#dc3545', textDecoration: 'underline', cursor: 'pointer' }}>Barangay</span>
                              <span
                                onClick={() => {
                                  setAddressFields({ ...addressFields, municipality: '', barangay: '' });
                                  setAvailableBarangays([]);
                                }}
                                style={{
                                  cursor: 'pointer',
                                  color: '#6c757d',
                                  fontSize: '12px',
                                  fontWeight: 'normal'
                                }}
                              >
                                ← Back to Cities
                              </span>
                            </div>
                          )}

                          {/* Address Selection Content */}
                          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                            {/* Province Selection */}
                            {!addressFields.province ? (
                              <div>
                                {availableProvinces.map(province => (
                                  <div
                                    key={province}
                                    onClick={() => {
                                      handleAddressFieldChange({ name: 'province', value: province });
                                    }}
                                    style={{
                                      padding: '10px 16px',
                                      cursor: 'pointer',
                                      borderBottom: '1px solid #eee',
                                      transition: 'background-color 0.2s',
                                      textAlign: 'left'
                                    }}
                                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                                    onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                                  >
                                    <span style={{ fontWeight: '500' }}>{province}</span>
                                  </div>
                                ))}
                              </div>
                            ) : !addressFields.municipality ? (
                              // Municipality Selection - Don't show selected province
                              <div>
                                {availableMunicipalities.map(municipality => (
                                  <div
                                    key={municipality}
                                    onClick={() => {
                                      handleAddressFieldChange({ name: 'municipality', value: municipality });
                                    }}
                                    style={{
                                      padding: '10px 16px',
                                      cursor: 'pointer',
                                      borderBottom: '1px solid #eee',
                                      transition: 'background-color 0.2s',
                                      textAlign: 'left'
                                    }}
                                    onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                                    onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                                  >
                                    <span style={{ fontWeight: '500' }}>{municipality}</span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              // Barangay Selection - Don't show selected city (also shows when barangay is already selected)
                              <div>
                                {availableBarangays.map(barangay => (
                                  <div
                                    key={barangay}
                                    onClick={async () => {
                                      await handleAddressFieldChange({ name: 'barangay', value: barangay });
                                      // Auto-close after selecting barangay
                                      setTimeout(() => {
                                        setShowAddressDropdown(false);
                                      }, 100);
                                    }}
                                    style={{
                                      padding: '10px 16px',
                                      cursor: 'pointer',
                                      borderBottom: '1px solid #eee',
                                      transition: 'background-color 0.2s',
                                      textAlign: 'left',
                                      backgroundColor: addressFields.barangay === barangay ? '#e7f3ff' : 'white'
                                    }}
                                    onMouseEnter={(e) => {
                                      if (addressFields.barangay !== barangay) {
                                        e.target.style.backgroundColor = '#f0f0f0';
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      if (addressFields.barangay !== barangay) {
                                        e.target.style.backgroundColor = 'white';
                                      } else {
                                        e.target.style.backgroundColor = '#e7f3ff';
                                      }
                                    }}
                                  >
                                    <span style={{ fontWeight: '500' }}>{barangay}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="col-md-12 mb-3">
                  <label htmlFor="childPurpose" className="form-label">Purpose of Examination</label>
                  <select
                    className="form-select"
                    id="childPurpose"
                    name="purpose_of_examination"
                    value={formData.purpose_of_examination}
                    onChange={handleChange}
                  >
                    <option value="Initial Assessment">Initial Assessment</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Special Education Evaluation">Special Education Evaluation</option>
                    <option value="Developmental Assessment">Developmental Assessment</option>
                    <option value="Behavioral Assessment">Behavioral Assessment</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <FaCheckCircle className="me-2" />
                    Save Child Profile
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const ChildProfiles = ({ user }) => {
  const [childProfiles, setChildProfiles] = useState([]);
  const [showChildForm, setShowChildForm] = useState(false);
  const [editingChild, setEditingChild] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchChildProfiles();
    }
  }, [user]);

  const fetchChildProfiles = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('personal_info')
        .select('*')
        .eq('parent_user_id', user.id)
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching child profiles:', error);
        setChildProfiles([]);
      } else {
        setChildProfiles(data || []);
      }
    } catch (error) {
      console.error('Error in fetchChildProfiles:', error);
      setChildProfiles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveChildProfile = async (childData) => {
    try {
      if (editingChild) {
        // Update existing child profile
        const { error } = await supabase
          .from('personal_info')
          .update({
            ...childData,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingChild.id);

        if (error) throw error;
      } else {
        // Create new child profile
        const { error } = await supabase
          .from('personal_info')
          .insert([{
            ...childData,
            parent_user_id: user.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }]);

        if (error) throw error;
      }

      // Refresh child profiles
      await fetchChildProfiles();
      setShowChildForm(false);
      setEditingChild(null);
    } catch (error) {
      console.error('Error saving child profile:', error);
      alert('Failed to save child profile. Please try again.');
    }
  };

  const handleDeleteChildProfile = async (childId) => {
    if (!window.confirm('Are you sure you want to delete this child profile? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('personal_info')
        .delete()
        .eq('id', childId)
        .eq('parent_user_id', user.id); // Security: ensure only own children can be deleted

      if (error) throw error;

      // Refresh child profiles
      await fetchChildProfiles();
    } catch (error) {
      console.error('Error deleting child profile:', error);
      alert('Failed to delete child profile. Please try again.');
    }
  };

  const handleEditChildProfile = (child) => {
    setEditingChild(child);
    setShowChildForm(true);
  };

  const handleAddChildProfile = () => {
    setEditingChild(null);
    setShowChildForm(true);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading child profiles...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4 child-profiles-page">
      <div className="row">
        <div className="col-12">
          <div className="info-card child-profiles-card">
            <div className="card-header child-profiles-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h5 className="card-title mb-0 child-profiles-title">
                <FaChild className="me-2" />
                Child Profiles
              </h5>
              <button 
                className="btn btn-sm btn-primary"
                onClick={handleAddChildProfile}
              >
                <FaPlus className="me-1" />
                Add Child
              </button>
            </div>
            <div className="card-body">
              {childProfiles.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Age</th>
                        <th>Sex</th>
                        <th>Date of Birth</th>
                        <th>Reference Number</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {childProfiles.map((child) => (
                        <tr key={child.id}>
                          <td><strong>{child.name}</strong></td>
                          <td>{child.age || 'N/A'}</td>
                          <td>{child.sex || 'N/A'}</td>
                          <td>{child.date_of_birth ? new Date(child.date_of_birth).toLocaleDateString() : 'N/A'}</td>
                          <td>{child.reference_number || 'N/A'}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-outline-primary me-2"
                              onClick={() => handleEditChildProfile(child)}
                            >
                              <FaEdit className="me-1" />
                              Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDeleteChildProfile(child.id)}
                            >
                              <FaTrash className="me-1" />
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-4">
                  <FaChild size={48} className="text-muted mb-3" />
                  <p className="text-muted">No child profiles yet.</p>
                  <button 
                    className="btn btn-primary"
                    onClick={handleAddChildProfile}
                  >
                    <FaPlus className="me-2" />
                    Add Your First Child Profile
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Child Profile Form Modal */}
      {showChildForm && (
        <ChildProfileForm
          child={editingChild}
          onSave={handleSaveChildProfile}
          onClose={() => {
            setShowChildForm(false);
            setEditingChild(null);
          }}
        />
      )}

      <style jsx>{`
        /* Child Profiles - #bd7880 palette */
        .child-profiles-page .child-profiles-title {
          color: #bd7880;
          font-weight: 700;
        }
        
        .child-profiles-page .child-profiles-header {
          background: linear-gradient(135deg, #d49a9f 0%, #bd7880 100%) !important;
          border-bottom: 1px solid rgba(189, 120, 128, 0.3);
          color: white;
        }
        
        .child-profiles-page .child-profiles-header .card-title,
        .child-profiles-page .child-profiles-header .btn-primary {
          color: white;
        }
        
        .child-profiles-page .btn-primary {
          background: linear-gradient(135deg, #c98a90 0%, #bd7880 100%) !important;
          border: none;
          color: white;
          font-weight: 600;
          transition: all 0.3s ease;
        }
        
        .child-profiles-page .btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #bd7880 0%, #a86b71 100%) !important;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(189, 120, 128, 0.45);
          color: white;
        }
        
        .child-profiles-page .btn-primary:focus {
          box-shadow: 0 0 0 0.2rem rgba(189, 120, 128, 0.35);
        }
        
        .child-profiles-page .btn-outline-primary {
          border-color: #bd7880;
          color: #bd7880;
        }
        
        .child-profiles-page .btn-outline-primary:hover {
          background: linear-gradient(135deg, #c98a90 0%, #bd7880 100%);
          border-color: #bd7880;
          color: white;
        }
        
        .child-profiles-page .info-card {
          border-radius: 1rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(189, 120, 128, 0.15);
        }
        
        .child-profiles-page .table thead {
          background: linear-gradient(135deg, #f5e8e9 0%, #f0e2e4 100%);
          border-bottom: 2px solid rgba(189, 120, 128, 0.3);
        }
        
        .child-profiles-page .table tbody tr:hover {
          background: linear-gradient(135deg, #faf5f6 0%, #f5e8e9 100%);
        }
        
        .child-profiles-page .form-control:focus,
        .child-profiles-page .form-select:focus {
          border-color: #bd7880;
          box-shadow: 0 0 0 0.2rem rgba(189, 120, 128, 0.25);
        }
        
        .child-profiles-page .spinner-border.text-primary {
          color: #bd7880 !important;
        }
        
        /* Child Profile Form Modal - #bd7880 */
        .child-profiles-page .modal-header {
          background: linear-gradient(135deg, #d49a9f 0%, #bd7880 100%) !important;
          border-bottom: 1px solid rgba(189, 120, 128, 0.3);
          color: white;
        }
        
        .child-profiles-page .modal-header .modal-title,
        .child-profiles-page .modal-header .btn-close {
          color: white;
        }
        
        .child-profiles-page .modal-content .btn-primary {
          background: linear-gradient(135deg, #c98a90 0%, #bd7880 100%) !important;
          border: none;
          color: white;
        }
        
        .child-profiles-page .modal-content .btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #bd7880 0%, #a86b71 100%) !important;
          color: white;
        }
      `}</style>
    </div>
  );
};

export default ChildProfiles;

