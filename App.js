import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
  Alert,
  RefreshControl,
  Dimensions,
  Platform,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import QRCode from 'react-native-qrcode-svg';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Camera } from 'expo-camera';
import { BarCodeScanner } from 'expo-barcode-scanner';

const { width, height } = Dimensions.get('window');

// ==================== Main App Component ====================
export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(true);
  const [properties, setProperties] = useState([]);
  const [currentTab, setCurrentTab] = useState('sale');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showPropertyModal, setShowPropertyModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Admin state
  const [activeAdminTab, setActiveAdminTab] = useState('dashboard');
  const [stats, setStats] = useState({
    total: 0,
    sale: 0,
    rent: 0,
    views: 0
  });

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    type: 'villa',
    category: 'sale',
    location: '',
    price: '',
    area: '',
    rooms: '',
    bathrooms: '',
    halls: '',
    age: '',
    description: '',
    phone: '',
    email: '',
    images: [],
    status: 'available'
  });

  // Load data on mount
  useEffect(() => {
    loadProperties();
    checkAdminStatus();
  }, []);

  useEffect(() => {
    calculateStats();
  }, [properties]);

  // ==================== Data Management ====================
  const loadProperties = async () => {
    try {
      const stored = await AsyncStorage.getItem('properties');
      if (stored) {
        setProperties(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading properties:', error);
    }
  };

  const saveProperties = async (data) => {
    try {
      await AsyncStorage.setItem('properties', JSON.stringify(data));
      setProperties(data);
    } catch (error) {
      console.error('Error saving properties:', error);
    }
  };

  const checkAdminStatus = async () => {
    try {
      const adminStatus = await AsyncStorage.getItem('isAdmin');
      if (adminStatus === 'true') {
        setIsAdmin(true);
        setShowLogin(false);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const calculateStats = () => {
    const total = properties.length;
    const sale = properties.filter(p => p.category === 'sale').length;
    const rent = properties.filter(p => p.category === 'rent').length;
    const views = properties.reduce((sum, p) => sum + (p.views || 0), 0);
    setStats({ total, sale, rent, views });
  };

  // ==================== Authentication ====================
  const handleLogin = async (username, password) => {
    if (username === 'admin' && password === 'admin123') {
      setIsAdmin(true);
      setShowLogin(false);
      await AsyncStorage.setItem('isAdmin', 'true');
      Alert.alert('نجاح', 'تم تسجيل الدخول بنجاح');
    } else {
      Alert.alert('خطأ', 'اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  const handleLogout = async () => {
    setIsAdmin(false);
    await AsyncStorage.removeItem('isAdmin');
    Alert.alert('تم', 'تم تسجيل الخروج بنجاح');
  };

  const viewAsGuest = () => {
    setIsAdmin(false);
    setShowLogin(false);
  };

  // ==================== Property Management ====================
  const addProperty = async () => {
    if (!formData.title || !formData.location || !formData.price || !formData.area) {
      Alert.alert('خطأ', 'الرجاء ملء جميع الحقول المطلوبة');
      return;
    }

    const newProperty = {
      id: Date.now(),
      ...formData,
      price: parseInt(formData.price),
      area: parseInt(formData.area),
      rooms: parseInt(formData.rooms) || 0,
      bathrooms: parseInt(formData.bathrooms) || 0,
      halls: parseInt(formData.halls) || 0,
      age: parseInt(formData.age) || 0,
      views: 0,
      createdAt: new Date().toISOString()
    };

    const updatedProperties = [...properties, newProperty];
    await saveProperties(updatedProperties);
    
    resetForm();
    setShowAddModal(false);
    Alert.alert('نجاح', 'تم إضافة العقار بنجاح');
  };

  const deleteProperty = async (id) => {
    Alert.alert(
      'تأكيد الحذف',
      'هل أنت متأكد من حذف هذا العقار؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            const updated = properties.filter(p => p.id !== id);
            await saveProperties(updated);
            Alert.alert('تم', 'تم حذف العقار بنجاح');
          }
        }
      ]
    );
  };

  const resetForm = () => {
    setFormData({
      title: '',
      type: 'villa',
      category: 'sale',
      location: '',
      price: '',
      area: '',
      rooms: '',
      bathrooms: '',
      halls: '',
      age: '',
      description: '',
      phone: '',
      email: '',
      images: [],
      status: 'available'
    });
  };

  // ==================== Image Picker ====================
  const pickImages = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('خطأ', 'يجب السماح بالوصول للصور');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const newImages = result.assets.map(asset => asset.uri);
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...newImages]
      }));
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('خطأ', 'يجب السماح بالوصول للكاميرا');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, result.assets[0].uri]
      }));
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  // ==================== Filtering & Search ====================
  const getFilteredProperties = () => {
    return properties.filter(p => {
      const matchesTab = p.category === currentTab;
      const matchesType = currentFilter === 'all' || p.type === currentFilter;
      const matchesSearch = !searchQuery || 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase());
      const isAvailable = p.status === 'available';
      return matchesTab && matchesType && matchesSearch && isAvailable;
    });
  };

  // ==================== QR Code ====================
  const showQR = (property) => {
    setSelectedProperty(property);
    setShowQRModal(true);
  };

  const shareQR = async () => {
    // Implementation for sharing QR code
    Alert.alert('مشاركة', 'سيتم مشاركة رمز QR');
  };

  // ==================== Utility Functions ====================
  const formatPrice = (price) => {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  const callPhone = (phone) => {
    Linking.openURL(`tel:${phone}`);
  };

  const openWhatsApp = (phone) => {
    const cleanPhone = phone.startsWith('0') ? '966' + phone.substring(1) : phone;
    Linking.openURL(`https://wa.me/${cleanPhone}`);
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadProperties().then(() => setRefreshing(false));
  }, []);

  // ==================== Render Functions ====================

  // Login Screen
  const renderLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loginContainer}>
          <Text style={styles.loginIcon}>🔐</Text>
          <Text style={styles.loginTitle}>تسجيل الدخول للإدارة</Text>
          <Text style={styles.loginSubtitle}>أدخل بيانات المدير للوصول للوحة التحكم</Text>

          <TextInput
            style={styles.input}
            placeholder="اسم المستخدم"
            value={username}
            onChangeText={setUsername}
            textAlign="right"
          />

          <TextInput
            style={styles.input}
            placeholder="كلمة المرور"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textAlign="right"
          />

          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => handleLogin(username, password)}
          >
            <Text style={styles.primaryButtonText}>دخول</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={viewAsGuest}
          >
            <Text style={styles.secondaryButtonText}>تصفح كزائر</Text>
          </TouchableOpacity>

          <Text style={styles.loginHint}>الافتراضي: admin / admin123</Text>
        </View>
      </SafeAreaView>
    );
  };

  // Admin Dashboard
  const renderAdminDashboard = () => (
    <ScrollView style={styles.adminContent}>
      <Text style={styles.sectionTitle}>لوحة المعلومات</Text>
      
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: '#f0fdf4' }]}>
          <Text style={styles.statIcon}>🏠</Text>
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>إجمالي العقارات</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#dbeafe' }]}>
          <Text style={styles.statIcon}>💰</Text>
          <Text style={styles.statValue}>{stats.sale}</Text>
          <Text style={styles.statLabel}>للبيع</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#fef3c7' }]}>
          <Text style={styles.statIcon}>🔑</Text>
          <Text style={styles.statValue}>{stats.rent}</Text>
          <Text style={styles.statLabel}>للإيجار</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: '#f3e8ff' }]}>
          <Text style={styles.statIcon}>👁️</Text>
          <Text style={styles.statValue}>{stats.views}</Text>
          <Text style={styles.statLabel}>المشاهدات</Text>
        </View>
      </View>

      <View style={styles.recentSection}>
        <Text style={styles.recentTitle}>أحدث العقارات</Text>
        {properties.slice(0, 5).map(property => (
          <View key={property.id} style={styles.recentItem}>
            <Image source={{ uri: property.images[0] || 'https://via.placeholder.com/100' }} style={styles.recentImage} />
            <View style={styles.recentInfo}>
              <Text style={styles.recentPropertyTitle}>{property.title}</Text>
              <Text style={styles.recentLocation}>{property.location}</Text>
            </View>
            <Text style={styles.recentPrice}>{formatPrice(property.price)} ر.س</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  // Admin Properties List
  const renderAdminProperties = () => (
    <ScrollView style={styles.adminContent}>
      <Text style={styles.sectionTitle}>إدارة العقارات</Text>
      
      {properties.map(property => (
        <View key={property.id} style={styles.adminPropertyCard}>
          <Image 
            source={{ uri: property.images[0] || 'https://via.placeholder.com/400' }}
            style={styles.adminPropertyImage}
          />
          <View style={styles.adminPropertyInfo}>
            <Text style={styles.adminPropertyTitle}>{property.title}</Text>
            <Text style={styles.adminPropertyLocation}>📍 {property.location}</Text>
            <Text style={styles.adminPropertyPrice}>{formatPrice(property.price)} ر.س</Text>
            
            <View style={styles.adminPropertyActions}>
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: '#3b82f6' }]}
                onPress={() => {/* Edit functionality */}}
              >
                <Text style={styles.actionButtonText}>✏️ تعديل</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.actionButton, { backgroundColor: '#ef4444' }]}
                onPress={() => deleteProperty(property.id)}
              >
                <Text style={styles.actionButtonText}>🗑️ حذف</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );

  // Add Property Form
  const renderAddPropertyForm = () => (
    <ScrollView style={styles.adminContent}>
      <Text style={styles.sectionTitle}>إضافة عقار جديد</Text>
      
      {/* Images Section */}
      <View style={styles.formSection}>
        <Text style={styles.formLabel}>صور العقار</Text>
        
        <View style={styles.imagePickerButtons}>
          <TouchableOpacity style={styles.imagePickerButton} onPress={pickImages}>
            <Text style={styles.imagePickerButtonText}>📸 اختر من المعرض</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.imagePickerButton} onPress={takePhoto}>
            <Text style={styles.imagePickerButtonText}>📷 التقط صورة</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.imagePreviewGrid}>
          {formData.images.map((uri, index) => (
            <View key={index} style={styles.imagePreviewItem}>
              <Image source={{ uri }} style={styles.imagePreview} />
              <TouchableOpacity 
                style={styles.removeImageButton}
                onPress={() => removeImage(index)}
              >
                <Text style={styles.removeImageText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      {/* Form Fields */}
      <TextInput
        style={styles.formInput}
        placeholder="عنوان العقار *"
        value={formData.title}
        onChangeText={text => setFormData(prev => ({ ...prev, title: text }))}
        textAlign="right"
      />

      <TextInput
        style={styles.formInput}
        placeholder="الموقع *"
        value={formData.location}
        onChangeText={text => setFormData(prev => ({ ...prev, location: text }))}
        textAlign="right"
      />

      <View style={styles.formRow}>
        <TextInput
          style={[styles.formInput, styles.halfInput]}
          placeholder="السعر (ريال) *"
          value={formData.price}
          onChangeText={text => setFormData(prev => ({ ...prev, price: text }))}
          keyboardType="numeric"
          textAlign="right"
        />

        <TextInput
          style={[styles.formInput, styles.halfInput]}
          placeholder="المساحة (م²) *"
          value={formData.area}
          onChangeText={text => setFormData(prev => ({ ...prev, area: text }))}
          keyboardType="numeric"
          textAlign="right"
        />
      </View>

      <View style={styles.formRow}>
        <TextInput
          style={[styles.formInput, styles.quarterInput]}
          placeholder="الغرف"
          value={formData.rooms}
          onChangeText={text => setFormData(prev => ({ ...prev, rooms: text }))}
          keyboardType="numeric"
          textAlign="right"
        />

        <TextInput
          style={[styles.formInput, styles.quarterInput]}
          placeholder="الحمامات"
          value={formData.bathrooms}
          onChangeText={text => setFormData(prev => ({ ...prev, bathrooms: text }))}
          keyboardType="numeric"
          textAlign="right"
        />

        <TextInput
          style={[styles.formInput, styles.quarterInput]}
          placeholder="الصالات"
          value={formData.halls}
          onChangeText={text => setFormData(prev => ({ ...prev, halls: text }))}
          keyboardType="numeric"
          textAlign="right"
        />

        <TextInput
          style={[styles.formInput, styles.quarterInput]}
          placeholder="العمر"
          value={formData.age}
          onChangeText={text => setFormData(prev => ({ ...prev, age: text }))}
          keyboardType="numeric"
          textAlign="right"
        />
      </View>

      <TextInput
        style={[styles.formInput, styles.textArea]}
        placeholder="الوصف التفصيلي"
        value={formData.description}
        onChangeText={text => setFormData(prev => ({ ...prev, description: text }))}
        multiline
        numberOfLines={4}
        textAlign="right"
      />

      <TextInput
        style={styles.formInput}
        placeholder="رقم التواصل *"
        value={formData.phone}
        onChangeText={text => setFormData(prev => ({ ...prev, phone: text }))}
        keyboardType="phone-pad"
        textAlign="right"
      />

      <View style={styles.formButtonsRow}>
        <TouchableOpacity style={styles.primaryButton} onPress={addProperty}>
          <Text style={styles.primaryButtonText}>💾 حفظ العقار</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton} onPress={resetForm}>
          <Text style={styles.secondaryButtonText}>إلغاء</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  // Admin Panel
  const renderAdminPanel = () => (
    <View style={styles.adminContainer}>
      {/* Admin Sidebar */}
      <View style={styles.adminSidebar}>
        <Text style={styles.adminLogo}>عقارات الجوف</Text>
        
        <TouchableOpacity 
          style={[styles.adminMenuItem, activeAdminTab === 'dashboard' && styles.adminMenuItemActive]}
          onPress={() => setActiveAdminTab('dashboard')}
        >
          <Text style={styles.adminMenuText}>📊 لوحة المعلومات</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.adminMenuItem, activeAdminTab === 'properties' && styles.adminMenuItemActive]}
          onPress={() => setActiveAdminTab('properties')}
        >
          <Text style={styles.adminMenuText}>🏘️ إدارة العقارات</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.adminMenuItem, activeAdminTab === 'add' && styles.adminMenuItemActive]}
          onPress={() => setActiveAdminTab('add')}
        >
          <Text style={styles.adminMenuText}>➕ إضافة عقار</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>تسجيل الخروج</Text>
        </TouchableOpacity>
      </View>

      {/* Admin Content */}
      <View style={styles.adminMainContent}>
        {activeAdminTab === 'dashboard' && renderAdminDashboard()}
        {activeAdminTab === 'properties' && renderAdminProperties()}
        {activeAdminTab === 'add' && renderAddPropertyForm()}
      </View>
    </View>
  );

  // Property Card
  const renderPropertyCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.propertyCard}
      onPress={() => {
        setSelectedProperty(item);
        setShowPropertyModal(true);
        // Increment views
        const updated = properties.map(p => 
          p.id === item.id ? { ...p, views: (p.views || 0) + 1 } : p
        );
        saveProperties(updated);
      }}
    >
      <Image 
        source={{ uri: item.images[0] || 'https://via.placeholder.com/400' }}
        style={styles.propertyImage}
      />
      
      <View style={styles.propertyInfo}>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>
            {item.category === 'sale' ? 'للبيع' : 'للإيجار'}
          </Text>
        </View>

        <Text style={styles.propertyTitle}>{item.title}</Text>
        <Text style={styles.propertyLocation}>📍 {item.location}</Text>

        <View style={styles.priceTag}>
          <Text style={styles.propertyPrice}>
            {formatPrice(item.price)} ر.س
            {item.category === 'rent' && <Text style={styles.priceNote}> /سنوياً</Text>}
          </Text>
        </View>

        <View style={styles.propertyFeatures}>
          {item.rooms > 0 && (
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>🛏️</Text>
              <Text style={styles.featureText}>{item.rooms}</Text>
            </View>
          )}
          {item.bathrooms > 0 && (
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>🚿</Text>
              <Text style={styles.featureText}>{item.bathrooms}</Text>
            </View>
          )}
          <View style={styles.feature}>
            <Text style={styles.featureIcon}>📏</Text>
            <Text style={styles.featureText}>{item.area} م²</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.qrButton}
          onPress={() => showQR(item)}
        >
          <Text style={styles.qrButtonText}>📱 عرض QR Code</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  // Property Detail Modal
  const renderPropertyModal = () => {
    if (!selectedProperty) return null;

    return (
      <Modal
        visible={showPropertyModal}
        animationType="slide"
        transparent={false}
      >
        <SafeAreaView style={styles.modalContainer}>
          <ScrollView>
            {/* Image Gallery */}
            <View style={styles.imageGallery}>
              <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
                {selectedProperty.images.map((uri, index) => (
                  <Image 
                    key={index}
                    source={{ uri }}
                    style={styles.galleryImage}
                  />
                ))}
              </ScrollView>
              
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowPropertyModal(false)}
              >
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>
                  {selectedProperty.category === 'sale' ? 'للبيع' : 'للإيجار'}
                </Text>
              </View>

              <Text style={styles.modalTitle}>{selectedProperty.title}</Text>
              <Text style={styles.modalLocation}>📍 {selectedProperty.location}</Text>

              <View style={[styles.priceTag, { marginVertical: 20 }]}>
                <Text style={[styles.propertyPrice, { fontSize: 28 }]}>
                  {formatPrice(selectedProperty.price)} ر.س
                  {selectedProperty.category === 'rent' && <Text style={styles.priceNote}> /سنوياً</Text>}
                </Text>
              </View>

              <View style={styles.featuresGrid}>
                {selectedProperty.rooms > 0 && (
                  <View style={styles.featureBox}>
                    <Text style={styles.featureBoxIcon}>🛏️</Text>
                    <Text style={styles.featureBoxText}>{selectedProperty.rooms} غرف</Text>
                  </View>
                )}
                {selectedProperty.bathrooms > 0 && (
                  <View style={styles.featureBox}>
                    <Text style={styles.featureBoxIcon}>🚿</Text>
                    <Text style={styles.featureBoxText}>{selectedProperty.bathrooms} حمام</Text>
                  </View>
                )}
                <View style={styles.featureBox}>
                  <Text style={styles.featureBoxIcon}>📏</Text>
                  <Text style={styles.featureBoxText}>{selectedProperty.area} م²</Text>
                </View>
                {selectedProperty.age > 0 && (
                  <View style={styles.featureBox}>
                    <Text style={styles.featureBoxIcon}>🏗️</Text>
                    <Text style={styles.featureBoxText}>{selectedProperty.age} سنوات</Text>
                  </View>
                )}
              </View>

              {selectedProperty.description && (
                <View style={styles.descriptionBox}>
                  <Text style={styles.descriptionTitle}>📋 الوصف</Text>
                  <Text style={styles.descriptionText}>{selectedProperty.description}</Text>
                </View>
              )}

              <View style={styles.contactButtons}>
                <TouchableOpacity 
                  style={[styles.contactButton, { backgroundColor: '#059669' }]}
                  onPress={() => callPhone(selectedProperty.phone)}
                >
                  <Text style={styles.contactButtonText}>📞 اتصل الآن</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.contactButton, { backgroundColor: '#25D366' }]}
                  onPress={() => openWhatsApp(selectedProperty.phone)}
                >
                  <Text style={styles.contactButtonText}>💬 واتساب</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  // QR Modal
  const renderQRModal = () => {
    if (!selectedProperty) return null;

    return (
      <Modal
        visible={showQRModal}
        animationType="fade"
        transparent={true}
      >
        <View style={styles.qrModalContainer}>
          <View style={styles.qrModalContent}>
            <Text style={styles.qrModalTitle}>QR Code للعقار</Text>
            
            <View style={styles.qrCodeWrapper}>
              <QRCode
                value={`property-${selectedProperty.id}`}
                size={250}
                color="#047857"
                backgroundColor="white"
              />
            </View>

            <Text style={styles.qrModalSubtitle}>امسح الرمز للوصول المباشر للعقار</Text>

            <View style={styles.qrModalButtons}>
              <TouchableOpacity 
                style={[styles.qrModalButton, { backgroundColor: '#059669' }]}
                onPress={shareQR}
              >
                <Text style={styles.qrModalButtonText}>مشاركة</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.qrModalButton, { backgroundColor: '#6b7280' }]}
                onPress={() => setShowQRModal(false)}
              >
                <Text style={styles.qrModalButtonText}>إغلاق</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // User Panel (Public View)
  const renderUserPanel = () => (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>عقارات الجوف</Text>
          <Text style={styles.headerSubtitle}>بوابتك لأفضل العقارات في منطقة الجوف</Text>
        </View>
        <TouchableOpacity onPress={() => setShowLogin(true)}>
          <Text style={styles.adminIcon}>🔐</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن عقار..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          textAlign="right"
        />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, currentTab === 'sale' && styles.tabActive]}
          onPress={() => setCurrentTab('sale')}
        >
          <Text style={[styles.tabText, currentTab === 'sale' && styles.tabTextActive]}>
            🏠 للبيع
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.tab, currentTab === 'rent' && styles.tabActive]}
          onPress={() => setCurrentTab('rent')}
        >
          <Text style={[styles.tabText, currentTab === 'rent' && styles.tabTextActive]}>
            🏘️ للإيجار
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
        {['all', 'villa', 'apartment', 'land', 'building', 'store'].map(filter => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterChip, currentFilter === filter && styles.filterChipActive]}
            onPress={() => setCurrentFilter(filter)}
          >
            <Text style={[styles.filterText, currentFilter === filter && styles.filterTextActive]}>
              {filter === 'all' ? 'الكل' : 
               filter === 'villa' ? 'فيلا' :
               filter === 'apartment' ? 'شقة' :
               filter === 'land' ? 'أرض' :
               filter === 'building' ? 'عمارة' : 'محل تجاري'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Properties List */}
      <FlatList
        data={getFilteredProperties()}
        renderItem={renderPropertyCard}
        keyExtractor={item => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.propertiesList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🏘️</Text>
            <Text style={styles.emptyText}>لا توجد عقارات متاحة حالياً</Text>
          </View>
        }
      />

      {renderPropertyModal()}
      {renderQRModal()}
    </SafeAreaView>
  );

  // Main Render
  if (showLogin) {
    return renderLogin();
  }

  if (isAdmin) {
    return renderAdminPanel();
  }

  return renderUserPanel();
}

// ==================== Styles ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c4a6e',
  },
  
  // Login Styles
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loginIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 16,
    color: '#cbd5e1',
    marginBottom: 30,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: '#059669',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: '#64748b',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loginHint: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 20,
  },

  // Header Styles
  header: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#67e8f9',
    marginTop: 5,
  },
  adminIcon: {
    fontSize: 32,
  },

  // Search Styles
  searchContainer: {
    padding: 15,
  },
  searchInput: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 25,
    fontSize: 16,
  },

  // Tabs Styles
  tabs: {
    flexDirection: 'row',
    padding: 10,
    gap: 10,
    justifyContent: 'center',
  },
  tab: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tabText: {
    color: '#cbd5e1',
    fontSize: 16,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },

  // Filters Styles
  filters: {
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  filterChip: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
  },
  filterChipActive: {
    backgroundColor: '#059669',
  },
  filterText: {
    color: '#334155',
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },

  // Property Card Styles
  propertiesList: {
    padding: 15,
  },
  propertyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 15,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  propertyImage: {
    width: '100%',
    height: 200,
  },
  propertyInfo: {
    padding: 15,
  },
  statusBadge: {
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  propertyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  propertyLocation: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 12,
  },
  priceTag: {
    backgroundColor: '#fef3c7',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#f59e0b',
  },
  propertyPrice: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#92400e',
    textAlign: 'center',
  },
  priceNote: {
    fontSize: 14,
    fontWeight: 'normal',
  },
  propertyFeatures: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  feature: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 20,
    marginBottom: 5,
  },
  featureText: {
    fontSize: 12,
    color: '#4b5563',
  },
  qrButton: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  qrButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  imageGallery: {
    height: 300,
    backgroundColor: '#000',
  },
  galleryImage: {
    width: width,
    height: 300,
    resizeMode: 'cover',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    left: 20,
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 30,
    color: '#000',
  },
  modalContent: {
    padding: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  modalLocation: {
    fontSize: 16,
    color: '#3b82f6',
    marginBottom: 20,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  featureBox: {
    width: (width - 60) / 2,
    backgroundColor: '#f0fdf4',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#d1fae5',
  },
  featureBoxIcon: {
    fontSize: 30,
    marginBottom: 8,
  },
  featureBoxText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#047857',
  },
  descriptionBox: {
    backgroundColor: '#f9fafb',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  descriptionText: {
    fontSize: 15,
    color: '#4b5563',
    lineHeight: 24,
  },
  contactButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  contactButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // QR Modal Styles
  qrModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  qrModalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 30,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  qrModalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#059669',
    marginBottom: 20,
  },
  qrCodeWrapper: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 20,
  },
  qrModalSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 20,
    textAlign: 'center',
  },
  qrModalButtons: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  qrModalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  qrModalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 18,
    color: '#fff',
  },

  // Admin Styles
  adminContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  adminSidebar: {
    width: 200,
    backgroundColor: '#1e293b',
    padding: 15,
  },
  adminLogo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
    textAlign: 'center',
  },
  adminMenuItem: {
    padding: 12,
    marginBottom: 5,
    borderRadius: 8,
  },
  adminMenuItemActive: {
    backgroundColor: 'rgba(5, 150, 105, 0.2)',
    borderLeftWidth: 3,
    borderLeftColor: '#059669',
  },
  adminMenuText: {
    color: '#fff',
    fontSize: 14,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    padding: 12,
    borderRadius: 8,
    marginTop: 'auto',
  },
  logoutButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  adminMainContent: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  adminContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
  },

  // Stats Styles
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 30,
  },
  statCard: {
    width: (width - 250 - 60) / 2,
    padding: 20,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#d1fae5',
  },
  statIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 5,
  },

  // Recent Properties
  recentSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  recentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
  },
  recentItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  recentImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  recentInfo: {
    flex: 1,
  },
  recentPropertyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  recentLocation: {
    fontSize: 12,
    color: '#6b7280',
  },
  recentPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#059669',
  },

  // Admin Property Card
  adminPropertyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 15,
    overflow: 'hidden',
  },
  adminPropertyImage: {
    width: '100%',
    height: 150,
  },
  adminPropertyInfo: {
    padding: 15,
  },
  adminPropertyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 5,
  },
  adminPropertyLocation: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  adminPropertyPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#92400e',
    marginBottom: 12,
  },
  adminPropertyActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
  },

  // Form Styles
  formSection: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },
  imagePickerButtons: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  imagePickerButton: {
    flex: 1,
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  imagePickerButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  imagePreviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  imagePreviewItem: {
    position: 'relative',
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeImageText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  formInput: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    marginBottom: 12,
    fontSize: 15,
  },
  formRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  quarterInput: {
    flex: 1,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  formButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
});