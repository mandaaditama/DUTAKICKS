import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import AuthScreen from '../screens/auth/AuthScreen';
import ProfileScreen from '../screens/auth/ProfileScreen';

// Catalog & Bidding
import CatalogHomeScreen from '../screens/catalog/CatalogHomeScreen';
import ProductDetailScreen from '../screens/catalog/ProductDetailScreen';
import BidFormScreen from '../screens/catalog/BidFormScreen';
import BidSuccessNotificationScreen from '../screens/catalog/BidSuccessNotificationScreen';

// Orders, Escrow & Rating
import PesananScreen from '../screens/orders/PesananScreen';
import OrderBidAcceptedScreen from '../screens/orders/OrderBidAcceptedScreen';
import OrderVerificationHubScreen from '../screens/orders/OrderVerificationHubScreen';
import OrderVerifiedShippingScreen from '../screens/orders/OrderVerifiedShippingScreen';
import OrderConfirmEscrowScreen from '../screens/orders/OrderConfirmEscrowScreen';
import OrderCompletedRatingScreen from '../screens/orders/OrderCompletedRatingScreen';

// Certificates & PDF Viewer
import CertificateDigitalScreen from '../screens/certificates/CertificateDigitalScreen';
import CertificatePdfExportScreen from '../screens/certificates/CertificatePdfExportScreen';
import CertificateDownloadNotifScreen from '../screens/certificates/CertificateDownloadNotifScreen';
import CertificatePdfPage1Screen from '../screens/certificates/CertificatePdfPage1Screen';
import CertificatePdfPage2Screen from '../screens/certificates/CertificatePdfPage2Screen';

// Seller Wallet & DutaVault Statements
import SellerWalletHomeScreen from '../screens/wallet/SellerWalletHomeScreen';
import WalletMutationsScreen from '../screens/wallet/WalletMutationsScreen';
import WithdrawBcaScreen from '../screens/wallet/WithdrawBcaScreen';
import WithdrawSuccessReceiptScreen from '../screens/wallet/WithdrawSuccessReceiptScreen';
import ExportStatementScreen from '../screens/wallet/ExportStatementScreen';
import StatementDownloadNotifScreen from '../screens/wallet/StatementDownloadNotifScreen';
import StatementPdfViewerScreen from '../screens/wallet/StatementPdfViewerScreen';

// Seller Pro (15 layar baru)
import SellerHomeScreen from '../screens/seller/SellerHomeScreen';
import SellerListingsScreen from '../screens/seller/SellerListingsScreen';
import SellerSellFormScreen from '../screens/seller/SellerSellFormScreen';
import SellerListingSuccessScreen from '../screens/seller/SellerListingSuccessScreen';
import SellerIncomingOfferScreen from '../screens/seller/SellerIncomingOfferScreen';
import SellerIncomingOrdersSlaScreen from '../screens/seller/SellerIncomingOrdersSlaScreen';
import SellerResiHubScreen from '../screens/seller/SellerResiHubScreen';
import SellerShippingToHubScreen from '../screens/seller/SellerShippingToHubScreen';
import SellerHubArrivalScanScreen from '../screens/seller/SellerHubArrivalScanScreen';
import SellerLabCuratorBenchScreen from '../screens/seller/SellerLabCuratorBenchScreen';
import SellerVerificationReleaseScreen from '../screens/seller/SellerVerificationReleaseScreen';
import SellerWithdrawBcaScreen from '../screens/seller/SellerWithdrawBcaScreen';
import SellerPayoutModalScreen from '../screens/seller/SellerPayoutModalScreen';
import SellerExportReceiptPdfScreen from '../screens/seller/SellerExportReceiptPdfScreen';
import SellerReceiptDownloadNotifScreen from '../screens/seller/SellerReceiptDownloadNotifScreen';
import SellerReceiptPdfViewerScreen from '../screens/seller/SellerReceiptPdfViewerScreen';

// DutaHub Admin & Sengketa (8 layar baru)
import AdminInboundQueueScreen from '../screens/admin/AdminInboundQueueScreen';
import AdminCurationBenchScreen from '../screens/admin/AdminCurationBenchScreen';
import AdminSpectrometerLogScreen from '../screens/admin/AdminSpectrometerLogScreen';
import AdminCertificateReleaseScreen from '../screens/admin/AdminCertificateReleaseScreen';
import AdminDisputeAuditScreen from '../screens/admin/AdminDisputeAuditScreen';
import AdminDisputeResolvedScreen from '../screens/admin/AdminDisputeResolvedScreen';
import AdminBapPdfPage1Screen from '../screens/admin/AdminBapPdfPage1Screen';
import AdminBapPdfPage2Screen from '../screens/admin/AdminBapPdfPage2Screen';

const Tab = createBottomTabNavigator();
const CatalogStack = createNativeStackNavigator();
const OrdersStack = createNativeStackNavigator();
const CertStack = createNativeStackNavigator();
const WalletStack = createNativeStackNavigator();
const SellerProStack = createNativeStackNavigator();
const AdminStack = createNativeStackNavigator();

function CatalogNavigator() {
  return (
    <CatalogStack.Navigator screenOptions={{ headerShown: false }}>
      <CatalogStack.Screen name="KatalogBeranda" component={CatalogHomeScreen} />
      <CatalogStack.Screen name="DetailProduk" component={ProductDetailScreen} />
      <CatalogStack.Screen name="FormPenawaran" component={BidFormScreen} />
      <CatalogStack.Screen name="NotifikasiPenawaran" component={BidSuccessNotificationScreen} />
    </CatalogStack.Navigator>
  );
}

function OrdersNavigator() {
  return (
    <OrdersStack.Navigator screenOptions={{ headerShown: false }}>
      <OrdersStack.Screen name="BerandaRiwayatPesanan" component={PesananScreen} />
      <OrdersStack.Screen name="PelacakanPenawaranDiterima" component={OrderBidAcceptedScreen} />
      <OrdersStack.Screen name="PelacakanVerifikasi27Titik" component={OrderVerificationHubScreen} />
      <OrdersStack.Screen name="PelacakanVerifikasiLolos" component={OrderVerifiedShippingScreen} />
      <OrdersStack.Screen name="KonfirmasiTerimaEscrow" component={OrderConfirmEscrowScreen} />
      <OrdersStack.Screen name="TransaksiSelesaiRating" component={OrderCompletedRatingScreen} />
      <OrdersStack.Screen name="SertifikatDigital" component={CertificateDigitalScreen} />
      <OrdersStack.Screen name="EksporSertifikatPdf" component={CertificatePdfExportScreen} />
      <OrdersStack.Screen name="NotifikasiDownloadSertifikat" component={CertificateDownloadNotifScreen} />
      <OrdersStack.Screen name="PdfViewerSertifikatHal1" component={CertificatePdfPage1Screen} />
      <OrdersStack.Screen name="PdfViewerSertifikatHal2" component={CertificatePdfPage2Screen} />
    </OrdersStack.Navigator>
  );
}

function CertNavigator() {
  return (
    <CertStack.Navigator screenOptions={{ headerShown: false }}>
      <CertStack.Screen name="SertifikatDigital" component={CertificateDigitalScreen} />
      <CertStack.Screen name="EksporSertifikatPdf" component={CertificatePdfExportScreen} />
      <CertStack.Screen name="NotifikasiDownloadSertifikat" component={CertificateDownloadNotifScreen} />
      <CertStack.Screen name="PdfViewerSertifikatHal1" component={CertificatePdfPage1Screen} />
      <CertStack.Screen name="PdfViewerSertifikatHal2" component={CertificatePdfPage2Screen} />
    </CertStack.Navigator>
  );
}

function WalletNavigator() {
  return (
    <WalletStack.Navigator screenOptions={{ headerShown: false }}>
      <WalletStack.Screen name="InventarisDompetPenjual" component={SellerWalletHomeScreen} />
      <WalletStack.Screen name="RiwayatMutasiDompet" component={WalletMutationsScreen} />
      <WalletStack.Screen name="TarikSaldoInstanBca" component={WithdrawBcaScreen} />
      <WalletStack.Screen name="ModalSuksesTransferBca" component={WithdrawSuccessReceiptScreen} />
      <WalletStack.Screen name="EksporRekeningKoran" component={ExportStatementScreen} />
      <WalletStack.Screen name="NotifikasiUnduhanRekeningKoran" component={StatementDownloadNotifScreen} />
      <WalletStack.Screen name="PdfViewerRekeningKoran" component={StatementPdfViewerScreen} />
    </WalletStack.Navigator>
  );
}

function SellerProNavigator() {
  return (
    <SellerProStack.Navigator screenOptions={{ headerShown: false }}>
      <SellerProStack.Screen name="SellerProDashboard" component={SellerHomeScreen} />
      <SellerProStack.Screen name="SellerFormPasangJual" component={SellerSellFormScreen} />
      <SellerProStack.Screen name="SellerListingBerhasil" component={SellerListingSuccessScreen} />
      <SellerProStack.Screen name="SellerPenawaranMasuk" component={SellerIncomingOfferScreen} />
      <SellerProStack.Screen name="SellerPesananMasukSla" component={SellerIncomingOrdersSlaScreen} />
      <SellerProStack.Screen name="SellerDetailResiHub" component={SellerResiHubScreen} />
      <SellerProStack.Screen name="SellerStatusKeHub" component={SellerShippingToHubScreen} />
      <SellerProStack.Screen name="SellerPaketTibaLab" component={SellerHubArrivalScanScreen} />
      <SellerProStack.Screen name="SellerUjiFisikMejaLab" component={SellerLabCuratorBenchScreen} />
      <SellerProStack.Screen name="SellerVerifikasiLolosCair" component={SellerVerificationReleaseScreen} />
      <SellerProStack.Screen name="SellerTarikSaldoBca" component={SellerWithdrawBcaScreen} />
      <SellerProStack.Screen name="SellerModalSuksesTransfer" component={SellerPayoutModalScreen} />
      <SellerProStack.Screen name="SellerEksporStrukPdf" component={SellerExportReceiptPdfScreen} />
      <SellerProStack.Screen name="SellerNotifDownloadStruk" component={SellerReceiptDownloadNotifScreen} />
      <SellerProStack.Screen name="SellerPdfViewerStruk" component={SellerReceiptPdfViewerScreen} />
    </SellerProStack.Navigator>
  );
}

function AdminNavigator() {
  return (
    <AdminStack.Navigator screenOptions={{ headerShown: false }}>
      <AdminStack.Screen name="AdminAntreanInbound" component={AdminInboundQueueScreen} />
      <AdminStack.Screen name="AdminMejaKurasi" component={AdminCurationBenchScreen} />
      <AdminStack.Screen name="AdminLogSpektrometer" component={AdminSpectrometerLogScreen} />
      <AdminStack.Screen name="AdminPenerbitanSertifikat" component={AdminCertificateReleaseScreen} />
      <AdminStack.Screen name="AdminAuditSengketa" component={AdminDisputeAuditScreen} />
      <AdminStack.Screen name="AdminPutusanSengketaSelesai" component={AdminDisputeResolvedScreen} />
      <AdminStack.Screen name="AdminBapPdfHal1" component={AdminBapPdfPage1Screen} />
      <AdminStack.Screen name="AdminBapPdfHal2" component={AdminBapPdfPage2Screen} />
    </AdminStack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, authLoading } = useApp();

  if (authLoading || (user && !user.role)) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.canvas }}>
        <ActivityIndicator size="large" color={COLORS.obsidian} />
      </View>
    );
  }

  if (!user) {
    return (
      <NavigationContainer>
        <AuthScreen />
      </NavigationContainer>
    );
  }

  const initialTab =
    user.role === 'admin'
      ? 'DutaHubTab'
      : user.role === 'seller'
        ? 'SellerProTab'
        : 'KatalogTab';

  return (
    <NavigationContainer>
      <Tab.Navigator
        initialRouteName={initialTab}
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: COLORS.crimson,
          tabBarInactiveTintColor: COLORS.textSubtle,
          tabBarLabelStyle: {
            fontFamily: FONTS.bodySemiBold,
            fontSize: 10,
            marginBottom: 4,
          },
          tabBarStyle: {
            height: 62,
            paddingTop: 6,
            borderTopColor: COLORS.borderDefault,
            backgroundColor: COLORS.white,
          },
          tabBarIcon: ({ color, size }) => {
            const icons = {
              KatalogTab: 'storefront',
              PesananTab: 'local-shipping',
              BarangSayaTab: 'inventory-2',
              SertifikatTab: 'verified-user',
              DompetTab: 'account-balance-wallet',
              SellerProTab: 'home',
              DutaHubTab: 'biotech',
              ProfilTab: 'person',
            };
            return <MaterialIcons name={icons[route.name] || 'circle'} size={size - 2} color={color} />;
          },
        })}
      >
        {user.role === 'buyer' && (
          <>
            <Tab.Screen name="KatalogTab" component={CatalogNavigator} options={{ title: 'Katalog' }} />
            <Tab.Screen name="PesananTab" component={OrdersNavigator} options={{ title: 'Pesanan' }} />
          </>
        )}
        {user.role === 'seller' && (
          <>
            <Tab.Screen name="SellerProTab" component={SellerProNavigator} options={{ title: 'Beranda' }} />
            <Tab.Screen name="BarangSayaTab" component={SellerListingsScreen} options={{ title: 'Barang Saya' }} />
            <Tab.Screen name="PesananTab" component={PesananScreen} options={{ title: 'Pesanan' }} />
          </>
        )}
        {user.role === 'admin' && (
          <>
            <Tab.Screen name="DutaHubTab" component={AdminNavigator} options={{ title: 'Verifikasi' }} />
            <Tab.Screen name="PesananTab" component={PesananScreen} options={{ title: 'Pesanan' }} />
          </>
        )}
        <Tab.Screen name="ProfilTab" component={ProfileScreen} options={{ title: 'Profil' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
