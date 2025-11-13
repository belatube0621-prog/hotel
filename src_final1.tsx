import React, { useEffect, useState } from 'react';

type ViewMode = 'customer' | 'kitchen' | 'owner';
type CustomerStep = 'home' | 'menu' | 'summary';
type OrderStatus = 'pending' | 'in-progress' | 'ready' | 'completed';
type OrderFilter = 'all' | OrderStatus;

interface MenuItemType {
  id: string;
  nameTop: string; // Language 1 (top)
  nameMiddle: string; // Language 2 (middle)
  nameBottom: string; // Language 3 (bottom)
  description: string;
  price: number;
  category: string;
  tags?: string[];
  imageUrl?: string;
}

interface CartItem {
  item: MenuItemType;
  quantity: number;
}

interface Order {
  id: string;
  tableCode: string;
  items: CartItem[];
  note?: string;
  status: OrderStatus;
  createdAt: string;
}

const INITIAL_MENU: MenuItemType[] = [
  {
    id: 'bruschetta',
    nameTop: 'Tomato Bruschetta',
    nameMiddle: 'Bruschetta de Tomate',
    nameBottom: 'Bruschetta Aux Tomates',
    description:
      'Grilled sourdough with marinated tomatoes, basil, and olive oil.',
    price: 7.5,
    category: 'Starters',
    tags: ['Vegetarian'],
  },
  {
    id: 'calamari',
    nameTop: 'Crispy Calamari',
    nameMiddle: 'Calamares Crujientes',
    nameBottom: '',
    description: 'Lightly battered squid with lemon and garlic aioli.',
    price: 9.5,
    category: 'Starters',
    tags: ['Shareable'],
  },
  {
    id: 'margherita-pizza',
    nameTop: 'Margherita Pizza',
    nameMiddle: 'Pizza Margarita',
    nameBottom: 'Pizza Margherita',
    description: 'Stone-baked with fresh mozzarella, basil, and tomato.',
    price: 12.5,
    category: 'Mains',
    tags: ['Vegetarian'],
  },
  {
    id: 'spicy-rigatoni',
    nameTop: 'Spicy Rigatoni',
    nameMiddle: 'Rigatoni Picante',
    nameBottom: '',
    description: 'Creamy tomato sauce, chili flakes, and parmesan.',
    price: 14,
    category: 'Mains',
    tags: ['Spicy'],
  },
  {
    id: 'grilled-salmon',
    nameTop: 'Grilled Salmon',
    nameMiddle: '',
    nameBottom: 'Saumon Grillé',
    description: 'Served with roasted vegetables and lemon butter.',
    price: 18,
    category: 'Mains',
    tags: ['Gluten-free'],
  },
  {
    id: 'house-lemonade',
    nameTop: 'House Lemonade',
    nameMiddle: 'Limonada de la Casa',
    nameBottom: '',
    description: 'Freshly squeezed lemons, simple syrup, and mint.',
    price: 4.5,
    category: 'Drinks',
    tags: ['Non-alcoholic'],
  },
  {
    id: 'iced-latte',
    nameTop: 'Iced Latte',
    nameMiddle: '',
    nameBottom: '',
    description: 'Double shot espresso over ice with milk.',
    price: 4,
    category: 'Drinks',
    tags: ['Caffeinated'],
  },
  {
    id: 'chocolate-torte',
    nameTop: 'Chocolate Torte',
    nameMiddle: 'Tarta de Chocolate',
    nameBottom: 'Tarte au Chocolat',
    description: 'Rich dark chocolate with vanilla creme.',
    price: 8,
    category: 'Desserts',
    tags: ['Vegetarian'],
  },
];

const OWNER_USERNAME_KEY = 'restaurant_owner_username';
const OWNER_PASSWORD_KEY = 'restaurant_owner_password';
const DEFAULT_OWNER_USERNAME = 'owner';
const DEFAULT_OWNER_PASSWORD = 'owner';

const RestaurantOrderingPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('customer');
  const [customerStep, setCustomerStep] = useState<CustomerStep>('home');
  const [tableCode, setTableCode] = useState<string>('');
  const [menuItems, setMenuItems] = useState<MenuItemType[]>(INITIAL_MENU);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [note, setNote] = useState<string>('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('all');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [recentOrderId, setRecentOrderId] = useState<string | null>(null);
  const [showOrderSent, setShowOrderSent] = useState<boolean>(false);

  // Owner auth state
  const [ownerUsername, setOwnerUsername] = useState<string>(DEFAULT_OWNER_USERNAME);
  const [ownerPassword, setOwnerPassword] = useState<string>(DEFAULT_OWNER_PASSWORD);
  const [ownerAuthenticated, setOwnerAuthenticated] = useState<boolean>(false);
  const [ownerUsernameInput, setOwnerUsernameInput] = useState<string>('');
  const [ownerPasswordInput, setOwnerPasswordInput] = useState<string>('');
  const [ownerAuthError, setOwnerAuthError] = useState<string | null>(null);
  const [newOwnerUsername, setNewOwnerUsername] = useState<string>('');
  const [newOwnerPassword, setNewOwnerPassword] = useState<string>('');
  const [ownerPasswordMessage, setOwnerPasswordMessage] = useState<string | null>(null);

  // Restaurant branding & social
  const [restaurantName, setRestaurantName] = useState<string>('Your Restaurant');
  const [restaurantSubtitle, setRestaurantSubtitle] = useState<string>('Order from your table using your phone.');
  const [logoImageUrl, setLogoImageUrl] = useState<string | null>(null);
  const [socialInstagram, setSocialInstagram] = useState<string>('');
  const [socialFacebook, setSocialFacebook] = useState<string>('');
  const [socialTiktok, setSocialTiktok] = useState<string>('');

  const menuCategories: string[] = [
    'All',
    ...Array.from(new Set(menuItems.map((item) => item.category))),
  ];

  const filteredMenuItems: MenuItemType[] =
    activeCategory === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === activeCategory);

  const totalCartItems = cartItems.reduce(
    (sum, cartItem) => sum + cartItem.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (sum, cartItem) => sum + cartItem.item.price * cartItem.quantity,
    0
  );

  const latestOrder: Order | undefined = recentOrderId
    ? orders.find((order) => order.id === recentOrderId)
    : orders[0];

  const steps: { id: CustomerStep; label: string }[] = [
    { id: 'home', label: 'Start' },
    { id: 'menu', label: 'Menu' },
    { id: 'summary', label: 'Review' },
  ];

  const orderFilterOptions: { id: OrderFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'pending', label: 'New' },
    { id: 'in-progress', label: 'Cooking' },
    { id: 'ready', label: 'Ready' },
    { id: 'completed', label: 'Done' },
  ];

  const filteredOrders: Order[] =
    orderFilter === 'all'
      ? orders
      : orders.filter((order) => order.status === orderFilter);

  const handleAddToCart = (menuItem: MenuItemType) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (cartItem) => cartItem.item.id === menuItem.id
      );

      if (existing) {
        return prev.map((cartItem) =>
          cartItem.item.id === menuItem.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }

      return [...prev, { item: menuItem, quantity: 1 }];
    });
  };

  const handleChangeQuantity = (itemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((cartItem) =>
          cartItem.item.id === itemId
            ? { ...cartItem, quantity: cartItem.quantity + delta }
            : cartItem
        )
        .filter((cartItem) => cartItem.quantity > 0)
    );
  };

  const handlePlaceOrder = () => {
    if (!tableCode.trim()) {
      setOrderError('Please enter your table number.');
      setCustomerStep('home');
      return;
    }

    if (cartItems.length === 0) {
      setOrderError('Your order is empty. Add items from the menu first.');
      setCustomerStep('menu');
      return;
    }

    const newOrder: Order = {
      id: String(Date.now()),
      tableCode: tableCode.trim(),
      items: cartItems,
      note: note.trim() ? note.trim() : undefined,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setRecentOrderId(newOrder.id);
    setShowOrderSent(true);
    setOrderError(null);
    setCartItems([]);
    setNote('');
    setCustomerStep('menu');
  };

  const handleStartFromHome = (event: React.FormEvent) => {
    event.preventDefault();

    if (!tableCode.trim()) {
      setOrderError('Please enter your table number to continue.');
      return;
    }

    setOrderError(null);
    setCustomerStep('menu');
  };

  const updateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
  };

  const getStatusBadgeClasses = (status: OrderStatus): string => {
    switch (status) {
      case 'pending':
        return 'inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800';
      case 'in-progress':
        return 'inline-flex items-center rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800';
      case 'ready':
        return 'inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800';
      case 'completed':
        return 'inline-flex items-center rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700';
      default:
        return 'inline-flex items-center rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700';
    }
  };

  const getStatusLabel = (status: OrderStatus): string => {
    switch (status) {
      case 'pending':
        return 'New';
      case 'in-progress':
        return 'Cooking';
      case 'ready':
        return 'Ready';
      case 'completed':
        return 'Done';
      default:
        return status;
    }
  };

  const handleAddMenuItem = () => {
    const newItem: MenuItemType = {
      id: `dish-${Date.now()}`,
      nameTop: 'New dish (Top Language)',
      nameMiddle: '',
      nameBottom: '',
      description: 'Describe this dish...',
      price: 0,
      category: 'Mains',
      tags: [],
      imageUrl: '',
    };

    setMenuItems((prev) => [newItem, ...prev]);
  };

  const handleRemoveMenuItem = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    setCartItems((prev) =>
      prev.filter((cartItem) => cartItem.item.id !== id)
    );
  };

  const updateMenuItemField = (
    id: string,
    field: 'nameTop' | 'nameMiddle' | 'nameBottom' | 'description' | 'category' | 'imageUrl',
    value: string
  ) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  const updateMenuItemPrice = (id: string, value: string) => {
    const numeric = parseFloat(value);
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, price: Number.isNaN(numeric) ? 0 : numeric }
          : item
      )
    );
  };

  const updateMenuItemTags = (id: string, value: string) => {
    const tagsArray = value
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              tags: tagsArray,
            }
          : item
      )
    );
  };

  const handleMenuItemImageUpload = (
    id: string,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        setMenuItems((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, imageUrl: result } : item
          )
        );
      }
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleLogoUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        setLogoImageUrl(result);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleOwnerLogin = (event: React.FormEvent) => {
    event.preventDefault();

    if (
      ownerUsernameInput.trim() === ownerUsername &&
      ownerPasswordInput === ownerPassword
    ) {
      setOwnerAuthenticated(true);
      setOwnerUsernameInput('');
      setOwnerPasswordInput('');
      setOwnerAuthError(null);
      setOwnerPasswordMessage(null);
      setViewMode('owner');
    } else {
      setOwnerAuthError('Incorrect username or password.');
    }
  };

  const handleOwnerPasswordUpdate = (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedUsername = newOwnerUsername.trim();
    const trimmedPassword = newOwnerPassword.trim();

    // Determine new values, falling back to current stored values if input is empty
    const updatedUsername = trimmedUsername || ownerUsername;
    const updatedPassword = trimmedPassword || ownerPassword;

    setOwnerUsername(updatedUsername);
    setOwnerPassword(updatedPassword);

    try {
      if (typeof window !== 'undefined') {
        // PERSISTENCE: Always save the determined current values to localStorage
        window.localStorage.setItem(OWNER_USERNAME_KEY, updatedUsername);
        window.localStorage.setItem(OWNER_PASSWORD_KEY, updatedPassword);
      }
    } catch (error) {
      console.error("Could not save credentials to local storage:", error);
    }

    setNewOwnerUsername('');
    setNewOwnerPassword('');
    setOwnerPasswordMessage(
      'Owner credentials updated successfully and stored in this browser.'
    );
  };

  const handleOwnerLogout = () => {
    setOwnerAuthenticated(false);
    setOwnerUsernameInput('');
    setOwnerPasswordInput('');
    setOwnerAuthError(null);
    setOwnerPasswordMessage(null);
    setViewMode('customer');
  };

  useEffect(() => {
    // Initialization: Load stored owner credentials or initialize defaults and save them.
    try {
      if (typeof window === 'undefined') return;

      const storedUsername = window.localStorage.getItem(
        OWNER_USERNAME_KEY
      );
      const storedPassword = window.localStorage.getItem(
        OWNER_PASSWORD_KEY
      );

      if (storedUsername && storedPassword) {
        // Use stored values if they exist
        setOwnerUsername(storedUsername);
        setOwnerPassword(storedPassword);
      } else {
        // Initialize with defaults AND save them immediately so they persist on next load
        window.localStorage.setItem(OWNER_USERNAME_KEY, DEFAULT_OWNER_USERNAME);
        window.localStorage.setItem(OWNER_PASSWORD_KEY, DEFAULT_OWNER_PASSWORD);
        setOwnerUsername(DEFAULT_OWNER_USERNAME);
        setOwnerPassword(DEFAULT_OWNER_PASSWORD);
      }
    } catch (error) {
      console.error("Error loading credentials from storage:", error);
    }
  }, []);

  useEffect(() => {
    if (!showOrderSent) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setShowOrderSent(false);
    }, 4000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [showOrderSent]);

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900">
      <div className="mx-auto flex max-w-5xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {logoImageUrl ? (
              <img
                src={logoImageUrl}
                alt={restaurantName}
                className="h-12 w-12 rounded-full object-cover"
              />
            ) : (
              <div className="bg-gray-200 border-2 border-dashed rounded-full h-12 w-12" />
            )}
            <div>
              <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                {restaurantName}
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                {restaurantSubtitle}
              </p>
              <div className="mt-1 flex flex-wrap gap-2 text-xs text-gray-500">
                {socialInstagram && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5">
                    IG: {socialInstagram}
                  </span>
                )}
                {socialFacebook && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5">
                    FB: {socialFacebook}
                  </span>
                )}
                {socialTiktok && (
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5">
                    TikTok: {socialTiktok}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-start rounded-full bg-gray-100 p-1 text-xs font-medium sm:mt-0">
            <button
              type="button"
              onClick={() => setViewMode('customer')}
              className={
                'flex-1 rounded-full px-3 py-1.5' +
                (viewMode === 'customer'
                  ? ' bg-white text-gray-900 shadow'
                  : ' text-gray-500')
              }
            >
              Guest
            </button>
            <button
              type="button"
              onClick={() => {
                if (ownerAuthenticated) {
                  setViewMode('kitchen');
                } else {
                  setViewMode('owner');
                  setOwnerAuthError('Sign in as owner to access the kitchen dashboard.');
                }
              }}
              className={
                'flex-1 rounded-full px-3 py-1.5' +
                (viewMode === 'kitchen'
                  ? ' bg-white text-gray-900 shadow'
                  : ownerAuthenticated
                  ? ' text-gray-500'
                  : ' text-gray-400')
              }
            >
              Kitchen
            </button>
            <button
              type="button"
              onClick={() => setViewMode('owner')}
              className={
                'flex-1 rounded-full px-3 py-1.5' +
                (viewMode === 'owner'
                  ? ' bg-white text-gray-900 shadow'
                  : ' text-gray-500')
              }
            >
              Owner
            </button>
          </div>
        </header>

        <main className="mt-4 flex-1 pb-8">
          {viewMode === 'customer' ? (
            <div className="space-y-3">
              {latestOrder && (
                <div className="rounded-2xl border border-dashed border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 sm:px-4 sm:py-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">
                        Latest order for table {latestOrder.tableCode}
                      </p>
                      <p className="mt-0.5 text-xs text-emerald-800">
                        Status: {getStatusLabel(latestOrder.status)}
                      </p>
                    </div>
                    <span
                      className={getStatusBadgeClasses(latestOrder.status)}
                    >
                      {getStatusLabel(latestOrder.status)}
                    </span>
                  </div>
                </div>
              )}

              {showOrderSent && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 sm:px-4 sm:py-3">
                  <p className="font-semibold">Order sent to the kitchen</p>
                  <p className="mt-0.5 text-xs text-emerald-800">
                    We will notify you when the kitchen updates your order status.
                  </p>
                </div>
              )}

              <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3 text-xs">
                  {steps.map((step, index) => {
                    const isActive = customerStep === step.id;

                    return (
                      <div
                        key={step.id}
                        className={
                          'flex flex-1 items-center gap-2 ' +
                          (isActive
                            ? 'text-emerald-700'
                            : 'text-gray-400')
                        }
                      >
                        <div
                          className={
                            'flex h-6 w-6 items-center justify-center rounded-full border text-xs font-semibold ' +
                            (isActive
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                              : 'border-gray-200 text-gray-400')
                          }
                        >
                          {index + 1}
                        </div>
                        <span className="text-xs font-medium">
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4">
                  {customerStep === 'home' && (
                    <div className="space-y-4">
                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-sm font-medium text-gray-900">
                          Enter your table number
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Your server will tell you your table number. We use it so your order goes to the right place.
                        </p>
                      </div>

                      <form
                        onSubmit={handleStartFromHome}
                        className="space-y-3"
                      >
                        <label className="block text-xs font-medium text-gray-700">
                          Table number
                          <input
                            value={tableCode}
                            onChange={(event) =>
                              setTableCode(event.target.value)
                            }
                            placeholder="e.g. A12"
                            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          />
                        </label>
                        <button
                          type="submit"
                          className="w-full rounded-full bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
                        >
                          Browse menu
                        </button>
                      </form>

                      {tableCode.trim() !== '' && (
                        <div className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                          Ordering for table {tableCode.trim()}
                        </div>
                      )}

                      {orderError && (
                        <p className="text-xs font-medium text-rose-600">
                          {orderError}
                        </p>
                      )}

                      <p className="text-xs text-gray-400">
                        When you are ready, review your order and send it straight to the kitchen.
                      </p>
                    </div>
                  )}

                  {customerStep === 'menu' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
                        <div className="text-xs">
                          <p className="font-semibold text-gray-900">
                            {tableCode.trim() !== ''
                              ? `Table ${tableCode.trim()}`
                              : 'No table selected'}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {tableCode.trim() !== ''
                              ? 'Add dishes and review your order before sending it to the kitchen.'
                              : 'Enter your table number on the Start step to link your order.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCustomerStep('summary')}
                          disabled={cartItems.length === 0}
                          className={
                            'inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold ' +
                            (cartItems.length === 0
                              ? 'cursor-not-allowed border-gray-200 text-gray-300'
                              : 'border-gray-200 text-gray-700 hover:border-gray-300')
                          }
                        >
                          View order
                          {cartItems.length > 0 && (
                            <span className="ml-2 rounded-full bg-gray-900 px-2 py-0.5 text-xs font-semibold text-white">
                              {cartItems.length}
                            </span>
                          )}
                        </button>
                      </div>

                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {menuCategories.map((category) => (
                          <button
                            key={category}
                            type="button"
                            onClick={() => setActiveCategory(category)}
                            className={
                              'whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium ' +
                              (activeCategory === category
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                : 'border-gray-200 bg-white text-gray-600')
                            }
                          >
                            {category}
                          </button>
                        ))}
                      </div>

                      <div className="mt-1 space-y-3">
                        {filteredMenuItems.map((item) => {
                          const inCart = cartItems.find(
                            (cartItem) => cartItem.item.id === item.id
                          );
                          const currentQuantity = inCart
                            ? inCart.quantity
                            : 0;

                          return (
                            <div
                              key={item.id}
                              className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm"
                            >
                              <div className="flex-1">
                                <div className="space-y-0.5">
                                  {item.nameTop && (
                                    <p className="text-sm font-semibold text-gray-900">
                                      {item.nameTop}
                                    </p>
                                  )}
                                  {item.nameMiddle && (
                                    <p className="text-xs font-medium text-gray-800">
                                      {item.nameMiddle}
                                    </p>
                                  )}
                                  {item.nameBottom && (
                                    <p className="text-xs text-gray-600">
                                      {item.nameBottom}
                                    </p>
                                  )}
                                </div>
                                <p className="mt-1 text-xs text-gray-500">
                                  {item.description}
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-semibold text-emerald-600">
                                    ${item.price.toFixed(2)}
                                  </span>
                                  {item.tags && item.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                      {item.tags.map((tag) => (
                                        <span
                                          key={tag}
                                          className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
                                        >
                                          {tag}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="flex flex-col items-center gap-2">
                                {item.imageUrl ? (
                                  <img
                                    src={item.imageUrl}
                                    alt={item.nameTop || 'Dish image'}
                                    className="h-16 w-16 rounded-xl object-cover"
                                  />
                                ) : (
                                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                                )}

                                {currentQuantity === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => handleAddToCart(item)}
                                    className="inline-flex items-center rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                                  >
                                    + Add
                                  </button>
                                ) : (
                                  <div className="inline-flex items-center rounded-full bg-gray-900 px-2 py-1 text-xs text-white">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleChangeQuantity(
                                          item.id,
                                          -1
                                        )
                                      }
                                      className="h-6 w-6 rounded-full bg-gray-800 text-center text-sm leading-6"
                                    >
                                      -
                                    </button>
                                    <span className="mx-2 text-xs font-semibold">
                                      {currentQuantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleChangeQuantity(
                                          item.id,
                                          1
                                        )
                                      }
                                      className="h-6 w-6 rounded-full bg-emerald-500 text-center text-sm leading-6"
                                    >
                                      +
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        {filteredMenuItems.length === 0 && (
                          <p className="text-xs text-gray-500">
                            No dishes in this category yet.
                          </p>
                        )}
                      </div>

                      {totalCartItems > 0 && (
                        <div className="mt-2 flex items-center justify-between rounded-xl bg-gray-900 px-3 py-2 text-xs text-white">
                          <div>
                            <p className="font-semibold">
                              {totalCartItems} item
                              {totalCartItems !== 1 ? 's' : ''} in order
                            </p>
                            <p className="text-xs text-gray-300">
                              Estimated total ${cartTotal.toFixed(2)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setCustomerStep('summary')}
                            className="rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-gray-900 hover:bg-emerald-400"
                          >
                            Review &amp; send
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {customerStep === 'summary' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-gray-900">
                          Order summary
                        </h2>
                        <button
                          type="button"
                          onClick={() => setCustomerStep('menu')}
                          className="text-xs font-medium text-emerald-700 hover:text-emerald-800"
                        >
                          Back to menu
                        </button>
                      </div>

                      {cartItems.length === 0 ? (
                        <div className="rounded-xl bg-slate-50 p-4 text-xs text-gray-500">
                          <p className="font-medium text-gray-700">
                            Your order is empty
                          </p>
                          <p className="mt-1">
                            Add dishes from the menu to see them here.
                          </p>
                          <button
                            type="button"
                            onClick={() => setCustomerStep('menu')}
                            className="mt-3 inline-flex items-center rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800"
                          >
                            Browse menu
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="divide-y divide-gray-100 rounded-xl border border-gray-100 bg-slate-50">
                            {cartItems.map((cartItem) => (
                              <div
                                key={cartItem.item.id}
                                className="flex items-center justify-between px-3 py-2"
                              >
                                <div>
                                  <div className="space-y-0.5">
                                    {cartItem.item.nameTop && (
                                      <p className="text-sm font-medium text-gray-900">
                                        {cartItem.item.nameTop}
                                      </p>
                                    )}
                                    {cartItem.item.nameMiddle && (
                                      <p className="text-xs font-medium text-gray-800">
                                        {cartItem.item.nameMiddle}
                                      </p>
                                    )}
                                    {cartItem.item.nameBottom && (
                                      <p className="text-xs text-gray-600">
                                        {cartItem.item.nameBottom}
                                      </p>
                                    )}
                                  </div>
                                  <p className="text-xs text-gray-500">
                                    ${cartItem.item.price.toFixed(2)} each
                                  </p>
                                </div>
                                <div className="flex items-center gap-3">
                                  <div className="inline-flex items-center rounded-full border border-gray-200 px-2 py-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleChangeQuantity(
                                          cartItem.item.id,
                                          -1
                                        )
                                      }
                                      className="h-5 w-5 rounded-full bg-gray-100 text-center text-xs leading-5"
                                    >
                                      -
                                    </button>
                                    <span className="px-2 text-xs font-semibold">
                                      {cartItem.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleChangeQuantity(
                                          cartItem.item.id,
                                          1
                                        )
                                      }
                                      className="h-5 w-5 rounded-full bg-gray-900 text-center text-xs leading-5 text-white"
                                    >
                                      +
                                    </button>
                                  </div>
                                  <p className="w-16 text-right text-sm font-semibold text-gray-900">
                                    $
                                    {(
                                      cartItem.item.price *
                                      cartItem.quantity
                                    ).toFixed(2)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <label className="mt-2 block text-xs font-medium text-gray-700">
                            Note for the kitchen (optional)
                            <textarea
                              value={note}
                              onChange={(event) =>
                                setNote(event.target.value)
                              }
                              rows={3}
                              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="Allergies, no onions, extra spicy, etc."
                            />
                          </label>

                          <button
                            type="button"
                            onClick={handlePlaceOrder}
                            className="mt-4 w-full rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                          >
                            Send order to kitchen
                          </button>

                          <p className="mt-2 text-xs text-gray-400">
                            Your order will appear on the kitchen dashboard in real time. A server will bring your food to table{' '}
                            {tableCode.trim() || '...'}.
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : viewMode === 'kitchen' ? (
            <div className="rounded-2xl bg-gray-900 p-4 text-gray-50 shadow-sm sm:p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                    Kitchen dashboard
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">Live orders</h2>
                  <p className="mt-1 text-xs text-gray-300">
                    New orders from guests appear here instantly.
                  </p>
                </div>
                <div className="mt-1 flex flex-wrap gap-2 text-xs sm:justify-end">
                  {orderFilterOptions.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setOrderFilter(option.id)}
                      className={
                        'rounded-full border px-3 py-1.5 font-medium ' +
                        (orderFilter === option.id
                          ? 'border-emerald-300 bg-emerald-500 text-gray-900'
                          : 'border-gray-700 text-gray-300 hover:border-gray-500')
                      }
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {filteredOrders.length === 0 ? (
                  <div className="col-span-full rounded-xl border border-dashed border-gray-700 bg-gray-800 px-4 py-6 text-center text-xs text-gray-300">
                    {orders.length === 0
                      ? 'No orders yet. New orders will appear here as soon as guests start ordering.'
                      : 'No orders in this view right now.'}
                  </div>
                ) : (
                  filteredOrders.map((order) => {
                    const orderTotal = order.items.reduce(
                      (sum, cartItem) =>
                        sum +
                        cartItem.item.price * cartItem.quantity,
                      0
                    );

                    return (
                      <div
                        key={order.id}
                        className={
                          'flex flex-col rounded-xl border bg-gray-800 p-3 text-xs shadow-sm ' +
                          (order.status === 'pending'
                            ? 'border-emerald-400'
                            : 'border-gray-700')
                        }
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-gray-50">
                              Table {order.tableCode}
                            </p>
                            <p className="mt-0.5 text-xs text-gray-400">
                              Placed{' '}
                              {new Date(
                                order.createdAt
                              ).toLocaleTimeString()}
                            </p>
                          </div>
                          <span
                            className={getStatusBadgeClasses(order.status)}
                          >
                            {getStatusLabel(order.status)}
                          </span>
                        </div>

                        <div className="mt-3 space-y-1">
                          {order.items.map((cartItem) => (
                            <div
                              key={cartItem.item.id}
                              className="flex justify-between text-xs text-gray-100"
                            >
                              <span>
                                {cartItem.quantity} x{' '}
                                {cartItem.item.nameTop || 'Dish'}
                              </span>
                              <span className="font-mono">
                                $
                                {(
                                  cartItem.item.price *
                                  cartItem.quantity
                                ).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {order.note && (
                          <div className="mt-2 rounded-lg bg-gray-900 px-2 py-1.5 text-xs text-amber-100">
                            <span className="font-semibold">Note: </span>
                            {order.note}
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-between">
                          <p className="text-xs font-semibold text-gray-50">
                            Total ${orderTotal.toFixed(2)}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {order.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(
                                    order.id,
                                    'in-progress'
                                  )
                                }
                                className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-gray-900 hover:bg-emerald-400"
                              >
                                Start
                              </button>
                            )}
                            {order.status === 'in-progress' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(order.id, 'ready')
                                }
                                className="rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-400"
                              >
                                Mark ready
                              </button>
                            )}
                            {order.status === 'ready' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(
                                    order.id,
                                    'completed'
                                  )
                                }
                                className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-900 hover:bg-white"
                              >
                                Complete
                              </button>
                            )}
                            {order.status === 'completed' && (
                              <span className="text-xs text-gray-400">
                                Completed
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
              {!ownerAuthenticated ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                      Owner
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-gray-900">
                      Secure owner access
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                      Sign in with your owner username and password to manage the menu, branding, and kitchen dashboard.
                    </p>
                  </div>

                  <form
                    onSubmit={handleOwnerLogin}
                    className="space-y-3"
                  >
                    <label className="block text-xs font-medium text-gray-700">
                      Owner username
                      <input
                        value={ownerUsernameInput}
                        onChange={(event) =>
                          setOwnerUsernameInput(event.target.value)
                        }
                        className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Enter owner username"
                      />
                    </label>
                    <label className="block text-xs font-medium text-gray-700">
                      Owner password
                      <input
                        type="password"
                        value={ownerPasswordInput}
                        onChange={(event) =>
                          setOwnerPasswordInput(event.target.value)
                        }
                        className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Enter owner password"
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-full bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
                    >
                      Enter owner mode
                    </button>
                  </form>

                  {ownerAuthError && (
                    <p className="text-xs font-medium text-rose-600">
                      {ownerAuthError}
                    </p>
                  )}

                  <p className="text-xs text-gray-400">
                    The initial owner credentials for first-time login are:{' '}
                    <span className="font-semibold">
                      Username: {DEFAULT_OWNER_USERNAME} / Password:{' '}
                      {DEFAULT_OWNER_PASSWORD}
                    </span>
                    . These credentials will remain changed in your browser after you log in.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                        Owner
                      </p>
                      <h2 className="mt-1 text-lg font-semibold text-gray-900">
                        Control panel
                      </h2>
                      <p className="mt-1 text-xs text-gray-500">
                        Manage your restaurant branding, menu, and see the kitchen dashboard in a separate tab.
                      </p>
                      <p className="mt-2 text-xs text-gray-500">
                        Current owner username:{' '}
                        <span className="font-semibold">
                          {ownerUsername}
                        </span>
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={handleAddMenuItem}
                        className="inline-flex items-center rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                      >
                        + Add dish
                      </button>
                      <button
                        type="button"
                        onClick={handleOwnerLogout}
                        className="text-xs font-medium text-gray-500 hover:text-gray-700"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>

                  {/* Branding section */}
                  <div className="mt-2 space-y-3 rounded-xl bg-slate-50 p-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                      Restaurant branding
                    </h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-xs font-medium text-gray-700">
                        Restaurant name
                        <input
                          value={restaurantName}
                          onChange={(event) =>
                            setRestaurantName(event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="Your Restaurant"
                        />
                      </label>
                      <label className="block text-xs font-medium text-gray-700">
                        Tagline / subtitle
                        <input
                          value={restaurantSubtitle}
                          onChange={(event) =>
                            setRestaurantSubtitle(event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="Short description shown under the name"
                        />
                      </label>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <label className="block text-xs font-medium text-gray-700">
                        Instagram Handle
                        <input
                          value={socialInstagram}
                          onChange={(event) =>
                            setSocialInstagram(event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="@yourrestaurant"
                        />
                      </label>
                      <label className="block text-xs font-medium text-gray-700">
                        Facebook URL Slug
                        <input
                          value={socialFacebook}
                          onChange={(event) =>
                            setSocialFacebook(event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="facebook.com/yourrestaurant"
                        />
                      </label>
                      <label className="block text-xs font-medium text-gray-700">
                        TikTok Handle
                        <input
                          value={socialTiktok}
                          onChange={(event) =>
                            setSocialTiktok(event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="@yourrestaurant"
                        />
                      </label>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-medium text-gray-700">
                          Logo
                        </p>
                        <div className="mt-2 flex items-center gap-3">
                          {logoImageUrl ? (
                            <img
                              src={logoImageUrl}
                              alt="Logo preview"
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="bg-gray-200 border-2 border-dashed rounded-full h-12 w-12" />
                          )}
                          <label className="block text-xs font-medium text-gray-700">
                            <span className="sr-only">Upload logo</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleLogoUpload}
                              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900"
                            />
                          </label>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400">
                        The restaurant name, logo, and social accounts appear at the top of the guest page. Guests will see updates instantly.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleOwnerPasswordUpdate}
                    className="mt-2 space-y-2"
                  >
                    <div className="grid gap-2 sm:grid-cols-2">
                      <label className="block text-xs font-medium text-gray-700">
                        New owner username (optional)
                        <input
                          value={newOwnerUsername}
                          onChange={(event) =>
                            setNewOwnerUsername(event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="New owner username"
                        />
                      </label>
                      <label className="block text-xs font-medium text-gray-700">
                        New owner password (optional)
                        <input
                          type="password"
                          value={newOwnerPassword}
                          onChange={(event) =>
                            setNewOwnerPassword(event.target.value)
                          }
                          className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="New owner password"
                        />
                      </label>
                    </div>
                    <div className="flex items-center justify-between">
                      <button
                        type="submit"
                        className="rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
                      >
                        Update credentials
                      </button>
                      {ownerPasswordMessage && (
                        <p className="text-xs text-emerald-600">
                          {ownerPasswordMessage}
                        </p>
                      )}
                    </div>
                    <p className="text-xs text-gray-400">
                      Credentials are stored in this browser. If you change them here, the old ones will be permanently replaced.
                    </p>
                  </form>

                  <div className="mt-3 space-y-3">
                    {menuItems.length === 0 && (
                      <p className="text-xs text-gray-500">
                        No dishes configured yet. Use "Add dish" to create your first menu item.
                      </p>
                    )}

                    {menuItems.map((item) => (
                      <div
                        key={item.id}
                        className="space-y-2 rounded-xl border border-gray-100 bg-slate-50 p-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.nameTop || 'Dish image'}
                                className="h-16 w-16 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                            )}
                            <p className="text-xs font-semibold text-gray-900">
                              ID: {item.id}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveMenuItem(item.id)}
                            className="text-xs font-medium text-rose-600 hover:text-rose-700"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-xs font-medium text-gray-700">
                            Dish name – top (Language 1)
                            <input
                              value={item.nameTop}
                              onChange={(event) =>
                                updateMenuItemField(
                                  item.id,
                                  'nameTop',
                                  event.target.value
                                )
                              }
                              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="Top name shown in guest view"
                            />
                          </label>
                          <label className="block text-xs font-medium text-gray-700">
                            Dish name – middle (Language 2)
                            <input
                              value={item.nameMiddle}
                              onChange={(event) =>
                                updateMenuItemField(
                                  item.id,
                                  'nameMiddle',
                                  event.target.value
                                )
                              }
                              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="Middle name (second language)"
                            />
                          </label>
                          <label className="block text-xs font-medium text-gray-700">
                            Dish name – bottom (Language 3)
                            <input
                              value={item.nameBottom}
                              onChange={(event) =>
                                updateMenuItemField(
                                  item.id,
                                  'nameBottom',
                                  event.target.value
                                )
                              }
                              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="Bottom name (third language)"
                            />
                          </label>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2">
                          <label className="block text-xs font-medium text-gray-700">
                            Price
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              value={item.price.toString()}
                              onChange={(event) =>
                                updateMenuItemPrice(
                                  item.id,
                                  event.target.value
                                )
                              }
                              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="0.00"
                            />
                          </label>
                          <label className="block text-xs font-medium text-gray-700">
                            Category
                            <input
                              value={item.category}
                              onChange={(event) =>
                                updateMenuItemField(
                                  item.id,
                                  'category',
                                  event.target.value
                                )
                              }
                              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="Starters, Mains, Drinks, Desserts..."
                            />
                          </label>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2">
                          <label className="block text-xs font-medium text-gray-700">
                            Tags (comma separated)
                            <input
                              value={
                                item.tags && item.tags.length > 0
                                  ? item.tags.join(', ')
                                  : ''
                              }
                              onChange={(event) =>
                                updateMenuItemTags(
                                  item.id,
                                  event.target.value
                                )
                              }
                              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="Spicy, Vegetarian, Gluten-free..."
                            />
                          </label>
                          <label className="block text-xs font-medium text-gray-700">
                            Image URL (optional)
                            <input
                              value={item.imageUrl || ''}
                              onChange={(event) =>
                                updateMenuItemField(
                                  item.id,
                                  'imageUrl',
                                  event.target.value
                                )
                              }
                              className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="https://example.com/dish-photo.jpg"
                            />
                          </label>
                        </div>

                        <label className="block text-xs font-medium text-gray-700">
                          Upload image from your device
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(event) =>
                              handleMenuItemImageUpload(item.id, event)
                            }
                            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900"
                          />
                        </label>

                        <label className="block text-xs font-medium text-gray-700">
                          Description
                          <textarea
                            value={item.description}
                            onChange={(event) =>
                              updateMenuItemField(
                                item.id,
                                'description',
                                event.target.value
                              )
                            }
                            rows={2}
                            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            placeholder="Short description for guests"
                          />
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default RestaurantOrderingPage;