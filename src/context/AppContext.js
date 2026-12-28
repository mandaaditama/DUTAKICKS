import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  COMPLETED_HISTORY,
  INITIAL_ORDER,
  INITIAL_WALLET,
  SNEAKERS,
} from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AppContext = createContext(null);

function getPreferredRole(authUser) {
  const role = authUser?.user_metadata?.role;
  return role === 'seller' || role === 'buyer' ? role : 'buyer';
}

export function AppProvider({ children }) {
  const [sneakers, setSneakers] = useState(SNEAKERS);
  const [selectedSize, setSelectedSize] = useState('EU 42');
  const [activeOrder, setActiveOrder] = useState(INITIAL_ORDER);
  const [completedOrders, setCompletedOrders] = useState(COMPLETED_HISTORY);
  const [wallet, setWallet] = useState(INITIAL_WALLET);
  const [latestBid, setLatestBid] = useState({
    bidCode: '#BID-DK-992108',
    sneaker: SNEAKERS[0],
    euSize: 'EU 42',
    amount: 2200000,
    validityDays: 3,
    paymentMethod: 'BCA Virtual Account',
    handlingFee: 0,
    shippingFee: 25000,
    totalAmount: 2225000,
  });
  const [expPoints, setExpPoints] = useState(0);
  const [sellerRole, setSellerRole] = useState('buyer');
  const [incomingOfferAccepted, setIncomingOfferAccepted] = useState(false);

  // Auth state (null = tampilkan layar Login)
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  // Seller Pro v2 state (15 layar Seller Pro)
  const [sellerPro, setSellerPro] = useState({
    name: 'Reno Adiputra',
    storeName: 'Sultan Sneakers ID',
    tier: 'Gold Pro • VVIP',
    rating: '4.9',
    totalSales: 142,
    availableBalance: 18450000,
    escrowHold: 4450000,
    monthlyGross: 48200000,
    soldCount: 19,
    legitRate: '99.3%',
    slaHours: '9.4 Jam',
    bankName: 'BCA',
    bankMasked: '8820 •••• 9102',
    inboundResi: 'DK-HUB-JKT-98214-SL',
    shippingMethod: 'Drop-Off Mandiri ke Hub (Gratis)',
    latestListing: {
      id: 'LST-DZ5485-982',
      sneaker: SNEAKERS[0],
      euSize: 'EU 42',
      usSize: 'US 8.5',
      price: 2450000,
      fee: 73500,
      netEstimate: 2376500,
    },
    lastPayout: {
      amount: 2200000,
      refCode: 'TRX-BCA-20231024-98214',
      date: '24 Okt 2023, 18:12:05 WIB',
    },
  });

  // DutaHub Admin & Dispute v2 state (8 layar Admin)
  const [dispute, setDispute] = useState({
    disputeCode: '#DSP-40912',
    orderCode: '#ORD-98214',
    sneakerName: "Air Jordan 1 Retro High OG 'Lost & Found' (Size 43)",
    buyerName: 'Hendra Gunawan',
    buyerHandle: '@sneakerhead_jkt',
    sellerName: 'Reno Adiputra',
    sellerHandle: '@sneakervault_id',
    claimReason: 'Indikasi perbedaan kardus sudut sobek & jahitan lidah.',
    escrowAmount: 2200000,
    status: 'investigating',
    auditorName: 'Dr. Dimas R. (ID #CUR-04)',
    bapDocCode: 'BA-ARB/DSP-40912/HUB-JKT/02/2025',
  });
  const [hubQueueCount, setHubQueueCount] = useState(12);
  const [hubCertIssued, setHubCertIssued] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data?.session?.user) {
        const u = data.session.user;
        setUser({
          id: u.id,
          email: u.email,
          fullName: u.user_metadata?.full_name || 'Member DutaKicks',
          username: u.user_metadata?.username || `@${(u.email || 'user').split('@')[0]}`,
          preferredRole: getPreferredRole(u),
          role: null,
          isDemo: false,
        });
      }
      setAuthLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const u = session.user;
        setUser((prev) => {
          const sameUser = prev?.id === u.id;
          return {
            ...(sameUser ? prev : {}),
            id: u.id,
            email: u.email,
            fullName: u.user_metadata?.full_name || 'Member DutaKicks',
            username: u.user_metadata?.username || `@${(u.email || 'user').split('@')[0]}`,
            preferredRole: getPreferredRole(u),
            role: sameUser ? prev.role : null,
            isDemo: false,
          };
        });
      }
    });

    async function syncFromSupabase() {
      try {
        const { data: snkData } = await supabase
          .from('sneakers')
          .select('*, sneaker_sizes(*)');
        if (mounted && snkData && snkData.length > 0) {
          const mapped = snkData.map((s) => ({
            id: s.id,
            sku: s.sku,
            brand: s.brand,
            name: s.name,
            edition: s.edition,
            condition: s.condition,
            releaseYear: s.release_year,
            category: s.category,
            imageUrl: s.image_url,
            isHypeDrop: s.is_hype_drop,
            lowestAsk: Number(s.lowest_ask),
            highestBid: Number(s.highest_bid),
            lastSale: Number(s.last_sale),
            sizes: (s.sneaker_sizes || []).map((sz) => ({
              eu: sz.eu_size,
              us: sz.us_size,
              uk: sz.uk_size,
              cm: sz.cm_size,
              askPrice: sz.ask_price ? Number(sz.ask_price) : null,
              stock: sz.stock_count,
              readyShip: sz.is_ready_ship,
              bidOnly: sz.is_bid_only,
            })),
          }));
          setSneakers(mapped);
        }
      } catch (_err) {
        // Keep local fallback seamlessly
      }
    }

    syncFromSupabase();

    const channel = supabase
      .channel('dutakicks-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        (payload) => {
          if (payload.new && payload.new.order_code === activeOrder.orderCode) {
            setActiveOrder((prev) => ({
              ...prev,
              status: payload.new.status || prev.status,
              escrowStatus: payload.new.escrow_status || prev.escrowStatus,
              verificationProgress:
                payload.new.verification_progress ?? prev.verificationProgress,
            }));
          }
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    if (!user || user.isDemo || user.role || !supabase) return;
    supabase
      .from('profiles')
      .select('role,full_name,username,bank_name,bank_account,bank_holder,exp_points,avatar_path')
      .eq('auth_user_id', user.id)
      .maybeSingle()
      .then(async ({ data }) => {
        const profileRole = data?.role || user.preferredRole || 'buyer';
        let avatarUrl = '';
        if (data?.avatar_path) {
          const { data: signedPhoto } = await supabase.storage
            .from('profile-avatars')
            .createSignedUrl(data.avatar_path, 60 * 60 * 24 * 7);
          avatarUrl = signedPhoto?.signedUrl || '';
        }
        setUser((p) => p && {
          ...p,
          role: profileRole,
          fullName: data?.full_name || p.fullName,
          username: data?.username || p.username,
          bankName: data?.bank_name || '',
          bankAccount: data?.bank_account || '',
          bankHolder: data?.bank_holder || '',
          expPoints: Number(data?.exp_points || 0),
          avatarPath: data?.avatar_path || null,
          avatarUrl,
        });
        setExpPoints(Number(data?.exp_points || 0));
      });
  }, [user]);
  async function submitBid({ listingId, sneaker, euSize, amount, validityDays, paymentMethod }) {
    if (!isSupabaseConfigured || !supabase || !listingId) {
      return { error: 'Pilih listing penjual yang aktif sebelum mengajukan tawaran.' };
    }

    const shippingFee = 25000;
    const totalAmount = Number(amount) + shippingFee;
    const { data, error } = await supabase.rpc('create_listing_offer', {
      p_listing: listingId,
      p_amount: Number(amount),
      p_validity_days: validityDays,
      p_payment_method: paymentMethod,
    });
    if (error) return { error: error.message };

    const bid = Array.isArray(data) ? data[0] : data;
    if (!bid?.id) return { error: 'Tawaran tidak berhasil tersimpan.' };
    const newBid = {
      id: bid?.id,
      bidCode: bid?.bid_code,
      listingId,
      sneaker,
      euSize,
      amount: Number(amount),
      validityDays,
      paymentMethod,
      handlingFee: 0,
      shippingFee,
      totalAmount,
    };
    setLatestBid(newBid);
    return newBid;
  }

  async function updateOrderStatus(status, extra = {}) {
    if (isSupabaseConfigured && supabase) {
      const { error: transitionError } = await supabase.rpc('lanjut', {
        p_order: activeOrder.id,
      });
      if (transitionError) return { error: transitionError.message };

      const { data, error: loadError } = await supabase
        .from('orders')
        .select('status,escrow_status,verification_progress')
        .eq('id', activeOrder.id)
        .single();
      if (loadError) return { error: loadError.message };
      setActiveOrder((prev) => ({
        ...prev,
        status: data.status,
        escrowStatus: data.escrow_status,
        verificationProgress: data.verification_progress,
      }));
      return { error: null };
    }
    setActiveOrder((prev) => ({ ...prev, status, ...extra }));
    return { error: null };
  }

  async function releaseEscrow() {
    const { error } = await updateOrderStatus('completed', {
      escrowStatus: 'released',
      verificationProgress: 27,
    });
    if (error) return { error };
    setWallet((prev) => ({
      ...prev,
      availableBalance: prev.availableBalance + activeOrder.price,
      escrowHoldBalance: Math.max(0, prev.escrowHoldBalance - activeOrder.price),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          refCode: activeOrder.orderCode,
          type: 'escrow_release',
          title: `Pelepasan Escrow ${activeOrder.sneakerName}`,
          subtitle: `Order ${activeOrder.orderCode} • ${activeOrder.buyerHandle}`,
          amount: activeOrder.price,
          fee: 0,
          status: 'settled',
          dateLabel: 'Baru saja',
        },
        ...prev.transactions,
      ],
    }));
    return { error: null };
  }

  async function submitReview({ rating, tags, comment }) {
    if (user?.isDemo) {
      const nextPoints = expPoints + 50;
      setExpPoints(nextPoints);
      setUser((previous) => previous ? { ...previous, expPoints: nextPoints } : previous);
      return { error: null, expPoints: nextPoints, demo: true };
    }
    if (!isSupabaseConfigured || !supabase || !user) {
      return { error: 'Masuk ke akun pembeli untuk mengirim ulasan.' };
    }

    const { data, error } = await supabase.rpc('submit_order_review', {
      p_order: activeOrder.id,
      p_rating: rating,
      p_tags: tags,
      p_comment: comment,
    });
    if (error) return { error: error.message };
    const nextPoints = Number(data || 0);
    setExpPoints(nextPoints);
    setUser((previous) => previous ? { ...previous, expPoints: nextPoints } : previous);
    return { error: null, expPoints: nextPoints, demo: false };
  }

  async function withdrawToBca(amount) {
    const numAmount = Number(amount);
    const refCode = `BCA-DK-${Math.floor(1000000000 + Math.random() * 8999999999)}`;
    setWallet((prev) => ({
      ...prev,
      availableBalance: Math.max(0, prev.availableBalance - numAmount),
      transactions: [
        {
          id: `tx-${Date.now()}`,
          refCode,
          type: 'payout_bca',
          title: 'Pencairan Saldo Instan ke Rekening BCA',
          subtitle: `BCA • ${prev.bankAccount} • BI-FAST Real-Time`,
          amount: -numAmount,
          fee: 0,
          status: 'settled',
          dateLabel: 'Baru saja',
        },
        ...prev.transactions,
      ],
    }));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('wallet_transactions').insert({
          ref_code: refCode,
          type: 'payout_bca',
          title: 'Pencairan Saldo Instan ke Rekening BCA',
          subtitle: `BCA • ${wallet.bankAccount} • BI-FAST Real-Time`,
          amount: -numAmount,
          fee: 0,
          status: 'settled',
          bank_info: `BCA ${wallet.bankAccount}`,
        });
      } catch (_err) {
        // Local state updated
      }
    }
    return refCode;
  }

  function mapSellerListingRow(row, sneaker) {
    const price = Number(row.price);
    const fee = Math.round(price * 0.03);
    return {
      id: row.id,
      sneaker,
      euSize: row.eu_size,
      usSize: `US ${row.us_size}`,
      itemCondition: row.item_condition,
      boxCondition: row.box_condition,
      boxImageUrl: row.box_image_url,
      price,
      fee,
      netEstimate: price - fee,
    };
  }

  async function saveListingDrafts({ sneaker, listings }) {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase belum dikonfigurasi.' };
    }

    const { data, error } = await supabase.rpc('create_listing_drafts', {
      p_sneaker: sneaker.id,
      p_listings: listings,
    });
    if (error) return { error: error.message };

    const rows = Array.isArray(data) ? data : data ? [data] : [];
    if (!rows.length) return { error: 'Draft listing tidak berhasil disimpan.' };
    return { listings: rows.map((row) => mapSellerListingRow(row, sneaker)) };
  }

  async function updateListingDraft({ listingId, sneaker, listing }) {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase belum dikonfigurasi.' };
    }

    const { data, error } = await supabase.rpc('update_listing_draft', {
      p_listing: listingId,
      p_sneaker: sneaker.id,
      p_eu_size: listing.eu_size,
      p_price: listing.price,
      p_item_condition: listing.item_condition,
      p_box_condition: listing.box_condition,
      p_box_image_url: listing.box_image_url,
    });
    if (error) return { error: error.message };

    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return { error: 'Perubahan draft tidak berhasil disimpan.' };
    return { listing: mapSellerListingRow(row, sneaker) };
  }

  async function sellerWithdrawBca(amount) {
    const numAmount = Number(amount) || 2200000;
    const refCode = `TRX-BCA-${Date.now().toString().slice(-8)}-98214`;
    setSellerPro((prev) => ({
      ...prev,
      availableBalance: Math.max(0, prev.availableBalance - numAmount),
      lastPayout: {
        amount: numAmount,
        refCode,
        date: 'Baru saja • BI-FAST Real-Time',
      },
    }));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('wallet_transactions').insert({
          ref_code: refCode,
          type: 'payout_bca',
          title: 'Pencairan Saldo Seller Pro ke BCA',
          subtitle: `BCA • ${sellerPro.bankMasked} • BI-FAST`,
          amount: -numAmount,
          fee: 0,
          status: 'settled',
          bank_info: `BCA ${sellerPro.bankMasked}`,
        });
      } catch (_err) {
        // Fallback local state updated
      }
    }
    return refCode;
  }

  async function resolveDispute(verdictStatus) {
    setDispute((prev) => ({
      ...prev,
      status: verdictStatus,
    }));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('disputes')
          .update({
            status: verdictStatus,
            resolved_at: new Date().toISOString(),
          })
          .eq('dispute_code', dispute.disputeCode);
      } catch (_err) {
        // Fallback local state updated
      }
    }
  }

  async function signIn({ email, password }) {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase belum dikonfigurasi. Hubungi administrator aplikasi.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { error: error.message };
    const u = data.user;
    setExpPoints(0);
    setUser({
      id: u.id,
      email: u.email,
      fullName: u.user_metadata?.full_name || 'Member DutaKicks',
      username: u.user_metadata?.username || `@${(u.email || 'user').split('@')[0]}`,
      preferredRole: getPreferredRole(u),
      role: null,
      isDemo: false,
    });
    return { error: null };
  }

  async function signUp({ email, password, fullName, username, role = 'buyer' }) {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase belum dikonfigurasi. Hubungi administrator aplikasi.' };
    }
    const trimmedUsername = username.trim();
    const cleanHandle = trimmedUsername.startsWith('@') ? trimmedUsername : `@${trimmedUsername}`;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          username: cleanHandle,
          role,
        },
      },
    });
    if (error) return { error: error.message };

    if (data?.user) {

      if (data.session) {
        setUser({
          id: data.user.id,
          email: data.user.email,
          fullName: fullName.trim(),
          username: cleanHandle,
          preferredRole: role,
          role: null,
          isDemo: false,
        });
      }
    }
    return { error: null, needsEmailConfirm: !data?.session };
  }

  function signInDemo(role = 'buyer') {
    const presets = {
      buyer: {
        id: '11111111-1111-1111-1111-111111111111',
        email: 'buyer@dutakicks.id',
        fullName: 'Duta Sneakerhead',
        username: '@sneakerhead_jkt',
        preferredRole: 'buyer',
        role: 'buyer',
        isDemo: true,
      },
      seller: {
        id: '22222222-2222-2222-2222-222222222222',
        email: 'seller@dutakicks.id',
        fullName: 'Reno Adiputra (Sultan Sneakers ID)',
        username: '@sneakervault_id',
        preferredRole: 'seller',
        role: 'seller',
        isDemo: true,
      },
      admin: {
        id: '33333333-3333-3333-3333-333333333333',
        email: 'dimas@dutahub.id',
        fullName: 'Dr. Dimas R. (#CUR-04)',
        username: '@dutahub_curator',
        preferredRole: 'admin',
        role: 'admin',
        isDemo: true,
      },
    };
    setExpPoints(0);
    setUser(presets[role] || presets.buyer);
  }

  async function signOut() {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (_err) {
        // Ignore
      }
    }
    setUser(null);
    setExpPoints(0);
  }

  async function updateProfile({ fullName, username, bankName, bankAccount, bankHolder }) {
    if (!isSupabaseConfigured || !supabase || !user || user.isDemo) {
      return { error: 'Perubahan profil memerlukan akun Supabase yang aktif.' };
    }

    const cleanHandle = username.startsWith('@') ? username.trim() : `@${username.trim()}`;
    const { error } = await supabase.rpc('update_profile', {
      p_full_name: fullName.trim(),
      p_username: cleanHandle,
      p_bank_name: bankName?.trim() || null,
      p_bank_account: bankAccount?.trim() || null,
      p_bank_holder: bankHolder?.trim() || null,
    });
    if (error) return { error: error.message };

    setUser((prev) =>
      prev
        ? {
          ...prev,
          fullName: fullName.trim(),
          username: cleanHandle,
          bankName: bankName?.trim() || '',
          bankAccount: bankAccount?.trim() || '',
          bankHolder: bankHolder?.trim() || '',
        }
        : prev
    );
    return { error: null };
  }

  async function updateProfileAvatar({ avatarPath = null, avatarUrl = null }) {
    if (!user) return { error: 'Masuk ke akun untuk mengubah foto profil.' };
    if (user.isDemo) {
      setUser((prev) => prev ? { ...prev, avatarPath: null, avatarUrl } : prev);
      return { error: null, demo: true };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Penyimpanan foto memerlukan koneksi Supabase.' };
    }

    const { error } = await supabase.rpc('update_profile_avatar', {
      p_avatar_path: avatarPath,
    });
    if (error) return { error: error.message };

    setUser((prev) => prev ? { ...prev, avatarPath, avatarUrl } : prev);
    return { error: null };
  }

  return (
    <AppContext.Provider
      value={{
        sneakers,
        selectedSize,
        setSelectedSize,
        activeOrder,
        completedOrders,
        setCompletedOrders,
        wallet,
        latestBid,
        expPoints,
        sellerRole,
        setSellerRole,
        incomingOfferAccepted,
        setIncomingOfferAccepted,
        sellerPro,
        setSellerPro,
        dispute,
        hubQueueCount,
        setHubQueueCount,
        hubCertIssued,
        setHubCertIssued,
        user,
        authLoading,
        isSupabaseConfigured,
        signIn,
        signUp,
        signInDemo,
        signOut,
        updateProfile,
        updateProfileAvatar,
        submitBid,
        updateOrderStatus,
        releaseEscrow,
        submitReview,
        withdrawToBca,
        saveListingDrafts,
        updateListingDraft,
        sellerWithdrawBca,
        resolveDispute,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
