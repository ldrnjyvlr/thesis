// pages/CompleteProfile.jsx - FIXED VERSION
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { FaUser, FaSave, FaExclamationTriangle } from 'react-icons/fa';
import { PhilippineAddressService } from '../utils/address';

const CompleteProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [personalInfo, setPersonalInfo] = useState({
    name: '',
    last_name: '',
    first_name: '',
    middle_initial: '',
    age: '',
    sex: '',
    civil_status: '',
    date_of_birth: '',
    place_of_birth: '',
    nationality: '',
    contact_number: '+63 9',
    religion: '',
    occupation: '',
    agency_affiliation: '',
    address: '',
    educational_attainment: '',
    purpose_of_examination: 'Initial Assessment',
  });

  // Atomic address fields
  const [addressFields, setAddressFields] = useState({
    barangay: '',
    municipality: '',
    province: '',
    country: 'Philippines'
  });

  // Atomic place of birth fields
  const [birthplaceFields, setBirthplaceFields] = useState({
    barangay: '',
    municipality: '',
    province: '',
    country: 'Philippines'
  });

  // Available options for dropdowns
  const [availableProvinces, setAvailableProvinces] = useState([]);
  const [availableMunicipalities, setAvailableMunicipalities] = useState([]);
  const [availableBarangays, setAvailableBarangays] = useState([]);
  const [availableBirthplaceMunicipalities, setAvailableBirthplaceMunicipalities] = useState([]);
  const [availableBirthplaceBarangays, setAvailableBirthplaceBarangays] = useState([]);
  const [error, setError] = useState(null);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [showPlaceOfBirthDropdown, setShowPlaceOfBirthDropdown] = useState(false);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [sexOptions, setSexOptions] = useState([]);
  const [civilStatusOptions, setCivilStatusOptions] = useState([]);
  const [religionOptions, setReligionOptions] = useState([]);
  const [agencyAffiliationOptions, setAgencyAffiliationOptions] = useState([]);
  const [educationalAttainmentOptions, setEducationalAttainmentOptions] = useState([]);
  const [purposeOptions, setPurposeOptions] = useState([]);
  const [loadingProfileOptions, setLoadingProfileOptions] = useState(true);
  
  // State for "Other" custom input fields
  const [customSex, setCustomSex] = useState('');
  const [customReligion, setCustomReligion] = useState('');
  const [customAgencyAffiliation, setCustomAgencyAffiliation] = useState('');
  const [customPurposeOfExamination, setCustomPurposeOfExamination] = useState('');

  // Load lookup options for Complete Profile dropdowns
  const loadProfileOptions = async () => {
    try {
      setLoadingProfileOptions(true);
      const { data, error } = await supabase
        .from('lookup_options')
        .select('id, category, label, value, sort_order, is_active')
        .in('category', [
          'sex',
          'civil_status',
          'religion',
          'agency_affiliation',
          'educational_attainment',
          'purpose_of_examination'
        ])
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) {
        console.error('Error loading profile lookup options:', error);
        return {
          sex: [],
          civil_status: [],
          religion: [],
          agency_affiliation: [],
          educational_attainment: [],
          purpose_of_examination: []
        };
      }

      const grouped = {
        sex: [],
        civil_status: [],
        religion: [],
        agency_affiliation: [],
        educational_attainment: [],
        purpose_of_examination: []
      };

      (data || []).forEach((row) => {
        if (grouped[row.category]) {
          grouped[row.category].push({
            id: row.id,
            label: row.label,
            value: row.value
          });
        }
      });

      setSexOptions(grouped.sex);
      setCivilStatusOptions(grouped.civil_status);
      setReligionOptions(grouped.religion);
      setAgencyAffiliationOptions(grouped.agency_affiliation);
      setEducationalAttainmentOptions(grouped.educational_attainment);
      setPurposeOptions(grouped.purpose_of_examination);

      return grouped;
    } catch (err) {
      console.error('Unexpected error loading profile lookup options:', err);
      return {
        sex: [],
        civil_status: [],
        religion: [],
        agency_affiliation: [],
        educational_attainment: [],
        purpose_of_examination: []
      };
    } finally {
      setLoadingProfileOptions(false);
    }
  };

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
    const { barangay, municipality, province, country } = addressFields;
    const parts = [barangay, municipality, province, country].filter(part => part && part.trim());
    return parts.join(', ');
  };

  // Helper function to parse existing place of birth into atomic fields
  const parseBirthplace = async (birthplaceString) => {
    return await parseAddress(birthplaceString);
  };

  // Helper function to concatenate atomic place of birth fields
  const concatenateBirthplace = (birthplaceFields) => {
    const { barangay, municipality, province, country } = birthplaceFields;
    const parts = [barangay, municipality, province, country].filter(part => part && part.trim());
    return parts.join(', ');
  };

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
      if (showPlaceOfBirthDropdown && birthplaceFields.province && birthplaceFields.municipality && availableBirthplaceBarangays.length === 0) {
        const barangays = await PhilippineAddressService.getBarangays(birthplaceFields.province, birthplaceFields.municipality);
        setAvailableBirthplaceBarangays(barangays);
      }
    };
    loadPOBBarangaysIfNeeded();
  }, [showPlaceOfBirthDropdown, birthplaceFields.province, birthplaceFields.municipality]);

  useEffect(() => {
    const getUser = async () => {
      try {
        // Load provinces on component mount
        setLoadingAddresses(true);
        const provinces = await PhilippineAddressService.getProvinces();
        setAvailableProvinces(provinces);

        // Load lookup options for profile dropdowns
        const profileOptions = await loadProfileOptions();
        
        const { data: { session } } = await supabase.auth.getSession();
        
        if (!session) {
          navigate('/login');
          return;
        }
        
        setUser(session.user);
        
        // CHECK USER ROLE FIRST
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', session.user.id)
          .single();
          
        if (roleData) {
          setUserRole(roleData.role);
          
          // IF NOT A PATIENT, REDIRECT TO DASHBOARD
          if (roleData.role !== 'patient') {
            navigate('/');
            return;
          }
        }
        
        // Only patients need to complete profile
        const { data, error } = await supabase
          .from('personal_info')
          .select('*')
          .eq('user_id', session.user.id)
          .single();
          
        if (error && error.code !== 'PGRST116') {
          console.error('Error fetching profile:', error);
          throw error;
        }
        
        if (data) {
          // If profile is already complete, redirect to dashboard
          if (data.sex !== 'Unspecified' && data.civil_status !== 'Unspecified' && data.date_of_birth) {
            navigate('/');
            return;
          }
          
          // Prepare date field
          let dob = data.date_of_birth ? new Date(data.date_of_birth).toISOString().split('T')[0] : '';
          
          // Parse existing name into separate fields
          const parsedName = parseName(data.name || '');
          
          // Define standard dropdown options based on lookup table,
          // with fallback to hard-coded defaults if lookup data is unavailable.
          const standardSexOptions = (
            profileOptions?.sex && profileOptions.sex.length
              ? profileOptions.sex.map((o) => o.value)
              : ['Male', 'Female']
          );

          const standardReligionOptions = (
            profileOptions?.religion && profileOptions.religion.length
              ? profileOptions.religion.map((o) => o.value)
              : [
                  'Roman Catholic', 'Iglesia ni Cristo', 'Philippine Independent Church',
                  'Seventh-day Adventist', 'Baptist', 'Methodist', 'Presbyterian',
                  'United Church of Christ in the Philippines', 'Jehovah\'s Witnesses',
                  'Mormon (LDS)', 'Islam', 'Buddhism', 'Hinduism', 'Judaism',
                  'Sikhism', 'Bahá\'í', 'Atheist', 'Agnostic'
                ]
          );

          const standardAgencyOptions = (
            profileOptions?.agency_affiliation && profileOptions.agency_affiliation.length
              ? profileOptions.agency_affiliation.map((o) => o.value)
              : [
                  'Government Agency', 'Private Company', 'Educational Institution',
                  'Healthcare Facility', 'Non-Governmental Organization (NGO)',
                  'Religious Organization', 'Military/Armed Forces', 'Law Enforcement',
                  'Social Services', 'Counseling Center', 'Rehabilitation Center',
                  'Mental Health Facility', 'Corporate', 'Freelance/Self-employed',
                  'Student', 'Unemployed', 'Retired'
                ]
          );

          const standardPurposeOptions = (
            profileOptions?.purpose_of_examination && profileOptions.purpose_of_examination.length
              ? profileOptions.purpose_of_examination.map((o) => o.value)
              : [
                  'Initial Assessment', 'Pre-Employment', 'Promotion',
                  'Annual Check-up', 'Clinical Evaluation', 'Educational Assessment',
                  'Legal Assessment'
                ]
          );
          
          // Check for custom "Other" values
          const sexValue = data.sex || '';
          const religionValue = data.religion || '';
          const agencyValue = data.agency_affiliation || '';
          const purposeValue = data.purpose_of_examination || 'Initial Assessment';
          
          // Set custom values if they're not in standard options
          let finalSex = sexValue;
          let finalReligion = religionValue;
          let finalAgencyAffiliation = agencyValue;
          let finalPurposeOfExamination = purposeValue;
          
          if (sexValue && !standardSexOptions.includes(sexValue) && sexValue !== 'Unspecified') {
            setCustomSex(sexValue);
            finalSex = 'Other';
          }
          
          if (religionValue && !standardReligionOptions.includes(religionValue)) {
            setCustomReligion(religionValue);
            finalReligion = 'Other';
          }
          
          if (agencyValue && !standardAgencyOptions.includes(agencyValue)) {
            setCustomAgencyAffiliation(agencyValue);
            finalAgencyAffiliation = 'Other';
          }
          
          if (purposeValue && !standardPurposeOptions.includes(purposeValue)) {
            setCustomPurposeOfExamination(purposeValue);
            finalPurposeOfExamination = 'Other';
          }
          
          // Set form data from existing profile
          setPersonalInfo({
            name: data.name || '',
            last_name: parsedName.last_name,
            first_name: parsedName.first_name,
            middle_initial: parsedName.middle_initial,
            age: data.age || '',
            sex: finalSex,
            civil_status: data.civil_status || '',
            date_of_birth: dob,
            place_of_birth: data.place_of_birth || '',
            nationality: data.nationality || '',
            contact_number: data.contact_number || '+63 9',
            religion: finalReligion,
            occupation: (data.occupation && data.occupation !== 'Unspecified') ? data.occupation : '',
            agency_affiliation: finalAgencyAffiliation,
            address: data.address || '',
            educational_attainment: data.educational_attainment || '',
            purpose_of_examination: finalPurposeOfExamination,
          });

          // Parse existing address into atomic fields
          const parsedAddress = await parseAddress(data.address);
          setAddressFields(parsedAddress);
          
          // Load municipalities and barangays for existing address
          if (parsedAddress.province) {
            const municipalities = await PhilippineAddressService.getMunicipalities(parsedAddress.province);
            setAvailableMunicipalities(municipalities);
            
            if (parsedAddress.municipality) {
              const barangays = await PhilippineAddressService.getBarangays(parsedAddress.province, parsedAddress.municipality);
              setAvailableBarangays(barangays);
            }
          }

          // Parse existing place of birth into atomic fields
          const parsedBirthplace = await parseBirthplace(data.place_of_birth);
          setBirthplaceFields(parsedBirthplace);
          
          // Load municipalities and barangays for existing birthplace
          if (parsedBirthplace.province) {
            const municipalities = await PhilippineAddressService.getMunicipalities(parsedBirthplace.province);
            setAvailableBirthplaceMunicipalities(municipalities);
            
            if (parsedBirthplace.municipality) {
              const barangays = await PhilippineAddressService.getBarangays(parsedBirthplace.province, parsedBirthplace.municipality);
              setAvailableBirthplaceBarangays(barangays);
            }
          }
        }
      } catch (error) {
        console.error('Error in getUser:', error);
        setError('Failed to load profile information. Please try again later.');
      } finally {
        setLoading(false);
        setLoadingAddresses(false);
      }
    };
    
    getUser();
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Handle "Other" option selections
    if (name === 'sex' && value === 'Other') {
      setPersonalInfo({
        ...personalInfo,
        [name]: value
      });
    } else if (name === 'religion' && value === 'Other') {
      setPersonalInfo({
        ...personalInfo,
        [name]: value
      });
    } else if (name === 'agency_affiliation' && value === 'Other') {
      setPersonalInfo({
        ...personalInfo,
        [name]: value
      });
    } else if (name === 'purpose_of_examination' && value === 'Other') {
      setPersonalInfo({
        ...personalInfo,
        [name]: value
      });
    } else {
      // If changing away from "Other", clear the custom value
      if (name === 'sex' && personalInfo.sex === 'Other' && value !== 'Other') {
        setCustomSex('');
      }
      if (name === 'religion' && personalInfo.religion === 'Other' && value !== 'Other') {
        setCustomReligion('');
      }
      if (name === 'agency_affiliation' && personalInfo.agency_affiliation === 'Other' && value !== 'Other') {
        setCustomAgencyAffiliation('');
      }
      if (name === 'purpose_of_examination' && personalInfo.purpose_of_examination === 'Other' && value !== 'Other') {
        setCustomPurposeOfExamination('');
      }
      
      setPersonalInfo({
        ...personalInfo,
        [name]: value
      });
    }
  };
  
  // Handle custom "Other" input changes
  const handleCustomInputChange = (field, value) => {
    switch (field) {
      case 'sex':
        setCustomSex(value);
        // Keep dropdown as "Other" - the custom value will be used on submit
        break;
      case 'religion':
        setCustomReligion(value);
        // Keep dropdown as "Other" - the custom value will be used on submit
        break;
      case 'agency_affiliation':
        setCustomAgencyAffiliation(value);
        // Keep dropdown as "Other" - the custom value will be used on submit
        break;
      case 'purpose_of_examination':
        setCustomPurposeOfExamination(value);
        // Keep dropdown as "Other" - the custom value will be used on submit
        break;
      default:
        break;
    }
  };

  const handleContactNumberChange = (e) => {
    const { value } = e.target;
    const prefix = '+63 9';
    
    // If value is shorter than the prefix, keep the prefix
    if (value.length < prefix.length) {
      setPersonalInfo({
        ...personalInfo,
        contact_number: prefix
      });
      return;
    }
    
    // If the value doesn't start with the prefix, restore it
    if (!value.startsWith(prefix)) {
      setPersonalInfo({
        ...personalInfo,
        contact_number: prefix + value.substring(prefix.length)
      });
      return;
    }
    
    // Otherwise, allow normal input
    setPersonalInfo({
      ...personalInfo,
      contact_number: value
    });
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
    
    // Update the main address field with concatenated value
    setPersonalInfo({
      ...personalInfo,
      address: concatenateAddress(updatedAddressFields)
    });
  };

  const handleBirthplaceFieldChange = async (e) => {
    const name = e.target?.name || e.name;
    const value = e.target?.value || e.value;
    const updatedBirthplaceFields = {
      ...birthplaceFields,
      [name]: value
    };
    setBirthplaceFields(updatedBirthplaceFields);
    
    // Update dependent dropdowns based on selection
    if (name === 'province') {
      const municipalities = await PhilippineAddressService.getMunicipalities(value);
      setAvailableBirthplaceMunicipalities(municipalities);
      setAvailableBirthplaceBarangays([]);
      // Reset municipality and barangay when province changes
      updatedBirthplaceFields.municipality = '';
      updatedBirthplaceFields.barangay = '';
      setBirthplaceFields(updatedBirthplaceFields);
    } else if (name === 'municipality') {
      const barangays = await PhilippineAddressService.getBarangays(updatedBirthplaceFields.province, value);
      setAvailableBirthplaceBarangays(barangays);
      // Reset barangay when municipality changes
      updatedBirthplaceFields.barangay = '';
      setBirthplaceFields(updatedBirthplaceFields);
    }
    
    // Update the main place_of_birth field with concatenated value
    setPersonalInfo({
      ...personalInfo,
      place_of_birth: concatenateBirthplace(updatedBirthplaceFields)
    });
  };

  const calculateAge = (dob) => {
    if (!dob) return '';
    
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age.toString();
  };

  const handleDateOfBirthChange = (e) => {
    const dob = e.target.value;
    const calculatedAge = calculateAge(dob);
    const ageNum = parseInt(calculatedAge) || 0;
    
    // Validate age is at least 18
    if (dob && ageNum < 18) {
      setError('You must be at least 18 years old to use this service. Minors are not allowed to make appointments themselves.');
      setPersonalInfo({
        ...personalInfo,
        date_of_birth: '',
        age: ''
      });
      return;
    }
    
    // Clear error if age is valid
    if (error && error.includes('at least 18 years old')) {
      setError(null);
    }
    
    setPersonalInfo({
      ...personalInfo,
      date_of_birth: dob,
      age: calculatedAge
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);
    
    try {
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Only update if user is a patient
      if (userRole !== 'patient') {
        navigate('/');
        return;
      }
      
      // Validate age is at least 18
      const ageNum = parseInt(personalInfo.age) || 0;
      if (!personalInfo.date_of_birth || ageNum < 18) {
        setError('You must be at least 18 years old to use this service. Minors are not allowed to make appointments themselves.');
        setSaving(false);
        return;
      }
      
      // Concatenate name fields into "Last, First Middle" format
      const fullName = concatenateName(
        personalInfo.last_name,
        personalInfo.first_name,
        personalInfo.middle_initial
      );
      
      // Prepare data for update or insert (exclude separate name fields)
      const { last_name, first_name, middle_initial, ...restPersonalInfo } = personalInfo;
      
      // Use custom values if "Other" is selected, otherwise use the selected value
      const finalSex = (restPersonalInfo.sex === 'Other' && customSex) ? customSex : restPersonalInfo.sex;
      const finalReligion = (restPersonalInfo.religion === 'Other' && customReligion) ? customReligion : restPersonalInfo.religion;
      const finalAgencyAffiliation = (restPersonalInfo.agency_affiliation === 'Other' && customAgencyAffiliation) ? customAgencyAffiliation : restPersonalInfo.agency_affiliation;
      const finalPurposeOfExamination = (restPersonalInfo.purpose_of_examination === 'Other' && customPurposeOfExamination) ? customPurposeOfExamination : restPersonalInfo.purpose_of_examination;
      
      const profileData = {
        ...restPersonalInfo,
        name: fullName, // Use concatenated name for database
        sex: finalSex,
        religion: finalReligion,
        agency_affiliation: finalAgencyAffiliation,
        purpose_of_examination: finalPurposeOfExamination,
        address: concatenateAddress(addressFields), // Ensure address is properly concatenated
        place_of_birth: concatenateBirthplace(birthplaceFields), // Ensure place of birth is properly concatenated
        user_id: user.id,
        updated_at: new Date().toISOString()
      };
      
      // First try to update
      const { data: existingProfile } = await supabase
        .from('personal_info')
        .select('id')
        .eq('user_id', user.id)
        .single();
        
      if (existingProfile) {
        // Update existing record
        const { error } = await supabase
          .from('personal_info')
          .update(profileData)
          .eq('user_id', user.id);
          
        if (error) throw error;
      } else {
        // Create new record
        const { error } = await supabase
          .from('personal_info')
          .insert([{
            ...profileData,
            created_at: new Date().toISOString()
          }]);
          
        if (error) throw error;
      }
      
      // Success! Show success message briefly before navigating
      console.log('Profile updated successfully, navigating to dashboard...');
      
      // Show success feedback to user
      setError(null);
      setSuccess(true);
      
      // Small delay to show success state, then navigate
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 1500);
      
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('Failed to update profile. Please try again.');
      setSaving(false); // Only set saving to false on error
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '70vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

 // If non-patient user somehow got here, redirect immediately
  if (userRole && userRole !== 'patient') {
    console.log('Non-patient user on complete profile page, redirecting');
    navigate('/');
    return null;
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-10">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white">
              <h4 className="mb-0">
                <FaUser className="me-2" /> Complete Your Profile
              </h4>
            </div>
            <div className="card-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  <FaExclamationTriangle className="me-2" /> {error}
                </div>
              )}
              
              {success && (
                <div className="alert alert-success" role="alert">
                  <i className="fas fa-check-circle me-2"></i> Profile saved successfully! Redirecting to dashboard...
                </div>
              )}
              
              <div className="alert alert-info mb-4">
                <p className="mb-0">
                  Welcome to MS GOROSPE Psychological Assessment Center! Please complete your profile to continue.
                  This information is needed for your assessment process.
                </p>
              </div>
              
              <form onSubmit={handleSubmit}>
                <div className="row mb-3">
                  <div className="col-md-4">
                    <label htmlFor="last_name" className="form-label">Last Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      id="last_name"
                      name="last_name"
                      value={personalInfo.last_name}
                      onChange={handleInputChange}
                      placeholder="Last Name"
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="first_name" className="form-label">First Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      id="first_name"
                      name="first_name"
                      value={personalInfo.first_name}
                      onChange={handleInputChange}
                      placeholder="First Name"
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="middle_initial" className="form-label">Middle Initial</label>
                    <input
                      type="text"
                      className="form-control"
                      id="middle_initial"
                      name="middle_initial"
                      value={personalInfo.middle_initial}
                      onChange={handleInputChange}
                      placeholder="Middle Initial"
                      maxLength="50"
                    />
                  </div>
                </div>
                
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="date_of_birth" className="form-label">Date of Birth *</label>
                    <input
                      type="date"
                      className="form-control"
                      id="date_of_birth"
                      name="date_of_birth"
                      value={personalInfo.date_of_birth}
                      onChange={handleDateOfBirthChange}
                      max={(() => {
                        const today = new Date();
                        const maxDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
                        return maxDate.toISOString().split('T')[0];
                      })()}
                      required
                    />
                    <small className="form-text text-muted">You must be at least 18 years old to use this service</small>
                  </div>
                </div>
                
                <div className="row mb-3">
                  <div className="col-md-4">
                    <label htmlFor="age" className="form-label">Age *</label>
                    <input
                      type="number"
                      className="form-control"
                      id="age"
                      name="age"
                      value={personalInfo.age}
                      onChange={handleInputChange}
                      readOnly
                    />
                    <small className="form-text text-muted">Auto-calculated from birth date</small>
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="sex" className="form-label">Sex *</label>
                    <select
                      className="form-select"
                      id="sex"
                      name="sex"
                      value={personalInfo.sex}
                      onChange={handleInputChange}
                      required
                      disabled={loadingProfileOptions}
                    >
                      {loadingProfileOptions ? (
                        <option value="">Loading options...</option>
                      ) : (
                        <>
                          <option value="">Select Sex</option>
                          {sexOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                          <option value="Other">Other</option>
                        </>
                      )}
                    </select>
                    {personalInfo.sex === 'Other' && (
                      <input
                        type="text"
                        className="form-control mt-2"
                        placeholder="Please specify"
                        value={customSex}
                        onChange={(e) => handleCustomInputChange('sex', e.target.value)}
                        required
                      />
                    )}
                  </div>
                  <div className="col-md-4">
                    <label htmlFor="civil_status" className="form-label">Civil Status *</label>
                    <select
                      className="form-select"
                      id="civil_status"
                      name="civil_status"
                      value={personalInfo.civil_status}
                      onChange={handleInputChange}
                      required
                      disabled={loadingProfileOptions}
                    >
                      {loadingProfileOptions ? (
                        <option value="">Loading options...</option>
                      ) : (
                        <>
                          <option value="">Select Civil Status</option>
                          {civilStatusOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </>
                      )}
                    </select>
                  </div>
                </div>
                
                <div className="mb-3">
                  <label className="form-label">Place of Birth *</label>
                  {loadingAddresses ? (
                    <div className="text-muted">Loading address options...</div>
                  ) : (
                    <div style={{ position: 'relative' }} data-place-of-birth-dropdown>
                      {/* Place of Birth Input Field */}
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Province, City, Barangay"
                        value={personalInfo.place_of_birth || ''}
                        readOnly
                        onClick={() => setShowPlaceOfBirthDropdown(!showPlaceOfBirthDropdown)}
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
                          {!birthplaceFields.province ? (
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
                          ) : !birthplaceFields.municipality ? (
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
                                  setBirthplaceFields({ ...birthplaceFields, province: '', municipality: '', barangay: '' });
                                  setAvailableBirthplaceMunicipalities([]);
                                  setAvailableBirthplaceBarangays([]);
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
                                  setBirthplaceFields({ ...birthplaceFields, municipality: '', barangay: '' });
                                  setAvailableBirthplaceBarangays([]);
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
                            {!birthplaceFields.province ? (
                              <div>
                                {availableProvinces.map(province => (
                                  <div
                                    key={province}
                                    onClick={() => {
                                      handleBirthplaceFieldChange({ name: 'province', value: province });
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
                            ) : !birthplaceFields.municipality ? (
                              // Municipality Selection
                              <div>
                                {availableBirthplaceMunicipalities.map(municipality => (
                                  <div
                                    key={municipality}
                                    onClick={() => {
                                      handleBirthplaceFieldChange({ name: 'municipality', value: municipality });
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
                              // Barangay Selection
                              <div>
                                {availableBirthplaceBarangays.map(barangay => (
                                  <div
                                    key={barangay}
                                    onClick={async () => {
                                      await handleBirthplaceFieldChange({ name: 'barangay', value: barangay });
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
                                      backgroundColor: birthplaceFields.barangay === barangay ? '#e7f3ff' : 'white'
                                    }}
                                    onMouseEnter={(e) => {
                                      if (birthplaceFields.barangay !== barangay) {
                                        e.target.style.backgroundColor = '#f0f0f0';
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      if (birthplaceFields.barangay !== barangay) {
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
                  <small className="form-text text-muted mt-2 d-block">
                    Place of birth: {personalInfo.place_of_birth || 'Click to select place of birth'}
                  </small>
                </div>

                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="nationality" className="form-label">Nationality *</label>
                    <input
                      type="text"
                      className="form-control"
                      id="nationality"
                      name="nationality"
                      value={personalInfo.nationality}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="contact_number" className="form-label">Contact Number *</label>
                    <input
                      type="tel"
                      className="form-control"
                      id="contact_number"
                      name="contact_number"
                      value={personalInfo.contact_number || '+63 9'}
                      onChange={handleContactNumberChange}
                      placeholder="+63 9XX XXX XXXX"
                      required
                    />
                    <small className="form-text text-muted">Include country code (e.g., +63 for Philippines)</small>
                  </div>
                </div>
                
                <div className="mb-3">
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
                        value={personalInfo.address || ''}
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
                              // Municipality Selection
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
                              // Barangay Selection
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
                  <small className="form-text text-muted mt-2 d-block">
                    Complete address: {personalInfo.address || 'Click to select address'}
                  </small>
                </div>
                
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="religion" className="form-label">Religion *</label>
                    <select
                      className="form-select"
                      id="religion"
                      name="religion"
                      value={personalInfo.religion}
                      onChange={handleInputChange}
                      disabled={loadingProfileOptions}
                    >
                      {loadingProfileOptions ? (
                        <option value="">Loading options...</option>
                      ) : (
                        <>
                          <option value="">Select Religion</option>
                          {religionOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                          <option value="Other">Other</option>
                        </>
                      )}
                    </select>
                    {personalInfo.religion === 'Other' && (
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
                  <div className="col-md-6">
                    <label htmlFor="occupation" className="form-label">Occupation *</label>
                    <input
                      type="text"
                      className="form-control"
                      id="occupation"
                      name="occupation"
                      value={personalInfo.occupation}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>
                
                <div className="row mb-3">
                  <div className="col-md-12">
                    <label htmlFor="agency_affiliation" className="form-label">Agency Affiliation *</label>
                    <select
                      className="form-select"
                      id="agency_affiliation"
                      name="agency_affiliation"
                      value={personalInfo.agency_affiliation}
                      onChange={handleInputChange}
                      disabled={loadingProfileOptions}
                    >
                      {loadingProfileOptions ? (
                        <option value="">Loading options...</option>
                      ) : (
                        <>
                          <option value="">Select Agency Affiliation</option>
                          {agencyAffiliationOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                          <option value="Other">Other</option>
                        </>
                      )}
                    </select>
                    {personalInfo.agency_affiliation === 'Other' && (
                      <input
                        type="text"
                        className="form-control mt-2"
                        placeholder="Please specify agency affiliation"
                        value={customAgencyAffiliation}
                        onChange={(e) => handleCustomInputChange('agency_affiliation', e.target.value)}
                        required
                      />
                    )}
                    <small className="form-text text-muted">
                      Select the type of agency, organization, or institution you are affiliated with
                    </small>
                  </div>
                </div>
                
                <div className="row mb-3">
                  <div className="col-md-6">
                    <label htmlFor="educational_attainment" className="form-label">Educational Attainment *</label>
                    <select
                      className="form-select"
                      id="educational_attainment"
                      name="educational_attainment"
                      value={personalInfo.educational_attainment}
                      onChange={handleInputChange}
                      required
                      disabled={loadingProfileOptions}
                    >
                      {loadingProfileOptions ? (
                        <option value="">Loading options...</option>
                      ) : (
                        <>
                          <option value="">Select Educational Attainment</option>
                          {educationalAttainmentOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </>
                      )}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="purpose_of_examination" className="form-label">Purpose of Examination *</label>
                    <select
                      className="form-select"
                      id="purpose_of_examination"
                      name="purpose_of_examination"
                      value={personalInfo.purpose_of_examination}
                      onChange={handleInputChange}
                      required
                      disabled={loadingProfileOptions}
                    >
                      {loadingProfileOptions ? (
                        <option value="">Loading options...</option>
                      ) : (
                        <>
                          <option value="">Select Purpose of Examination</option>
                          {purposeOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                          <option value="Other">Other</option>
                        </>
                      )}
                    </select>
                    {personalInfo.purpose_of_examination === 'Other' && (
                      <input
                        type="text"
                        className="form-control mt-2"
                        placeholder="Please specify purpose of examination"
                        value={customPurposeOfExamination}
                        onChange={(e) => handleCustomInputChange('purpose_of_examination', e.target.value)}
                        required
                      />
                    )}
                  </div>
                </div>
                
                <div className="d-grid gap-2 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving || success}
                  >
                    {saving ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Saving...
                      </>
                    ) : success ? (
                      <>
                        <i className="fas fa-check me-2"></i> Saved Successfully!
                      </>
                    ) : (
                      <>
                        <FaSave className="me-2" /> Save Profile
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;