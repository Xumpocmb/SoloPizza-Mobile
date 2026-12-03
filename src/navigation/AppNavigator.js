import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { Image, Text, View, StyleSheet, useColorScheme, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { light, dark } from '../theme/colors';

// Тема навигации = палитра сайта (src/theme/colors.js): заголовки, таб-бар, фон.
// Следует системной теме телефона, как класс .dark на сайте.
const makeNavTheme = (palette) => ({
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: palette.accent,
    background: palette.bg,
    card: palette.headerBg,
    text: palette.text,
    border: palette.divider,
  },
});

// Импорт экранов
import HomeScreen from '../screens/HomeScreen';
import CatalogScreen from '../screens/CatalogScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import VacancyListScreen from '../screens/VacancyListScreen';
import VacancyDetailScreen from '../screens/VacancyDetailScreen';
import VacancyApplyScreen from '../screens/VacancyApplyScreen';
import ContactsScreen from '../screens/ContactsScreen';
import ReviewsScreen from '../screens/ReviewsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Компонент иконки корзины с бейджем
function CartIcon({ size }) {
  const itemCount = useSelector((state) => state.cart.itemsCount); // сумма количеств, считает сервер

  return (
    <View style={styles.cartIconContainer}>
      <Image source={require('../../assets/tab/basket.png')} style={{ width: size, height: size }} />
      {itemCount > 0 && (
        <View style={styles.badge} accessibilityLabel={`В корзине ${itemCount} шт.`}>
          <Text style={styles.badgeText}>{itemCount > 99 ? '99+' : itemCount}</Text>
        </View>
      )}
    </View>
  );
}

// Экраны, которые открываются поверх вкладки: таб-бар внизу остаётся виден всегда.
// Каждая вкладка — свой стек; navigate('ProductDetail') кладёт экран в стек текущей вкладки.
const stackScreenOptions = {
  headerTitleAlign: 'center',
  headerStyle: {
    backgroundColor: '#079b59',
    ...(Platform.OS === 'web' ? { height: 56 } : {}),
  },
  headerTintColor: '#FFFFFF',
  headerTitleStyle: {
    fontWeight: 'bold',
  },
};

const sharedScreens = (
  <>
    <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Вход' }} />
    {/* без заголовка: название товара и так крупно под фото */}
    <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: '' }} />
    <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Оформление заказа' }} />
    <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} options={{ title: 'История заказов' }} />
    <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Детали заказа' }} />
    <Stack.Screen name="Vacancies" component={VacancyListScreen} options={{ title: 'Вакансии' }} />
    <Stack.Screen name="VacancyDetail" component={VacancyDetailScreen} options={{ title: 'Вакансия' }} />
    <Stack.Screen name="VacancyApply" component={VacancyApplyScreen} options={{ title: 'Отклик на вакансию' }} />
    <Stack.Screen name="Contacts" component={ContactsScreen} options={{ title: 'Контакты' }} />
    <Stack.Screen name="Reviews" component={ReviewsScreen} options={{ title: 'Отзывы' }} />
  </>
);

const makeTabStack = (rootName, RootScreen, title) =>
  function TabStack() {
    return (
      <Stack.Navigator screenOptions={stackScreenOptions}>
        <Stack.Screen name={rootName} component={RootScreen} options={{ headerShown: false, title }} />
        {sharedScreens}
      </Stack.Navigator>
    );
  };

const HomeStack = makeTabStack('HomeMain', HomeScreen, 'Главная');
const CatalogStack = makeTabStack('CatalogMain', CatalogScreen, 'Каталог');
const CartStack = makeTabStack('CartMain', CartScreen, 'Корзина');
const ProfileStack = makeTabStack('ProfileMain', ProfileScreen, 'Профиль');

// Главный навигатор приложения
export default function AppNavigator() {
  const scheme = useColorScheme();
  const palette = scheme === 'dark' ? dark : light;
  // своя высота таб-бара отключает авто-отступ под системную панель (3 кнопки Android, полоска iPhone) — добавляем вручную
  const { bottom } = useSafeAreaInsets();
  return (
    <NavigationContainer theme={makeNavTheme(palette)}>
      <Tab.Navigator
        backBehavior="history"
        screenOptions={{
          tabBarActiveTintColor: palette.accent,
          tabBarInactiveTintColor: palette.textMuted,
          tabBarStyle: {
            backgroundColor: palette.headerBg,
            borderTopWidth: 1,
            borderTopColor: palette.divider,
            height: 60 + bottom,
            paddingBottom: 5 + bottom,
          },
          headerShown: false,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={{
            tabBarLabel: 'Главная',
            tabBarIcon: ({ size }) => (
              <View style={[styles.soloIcon, { width: size, height: size }]}>
                <Text style={styles.soloText}>SOLO</Text>
              </View>
            ),
          }}
        />
        <Tab.Screen
          name="Catalog"
          component={CatalogStack}
          options={{
            tabBarLabel: 'Каталог',
            tabBarIcon: ({ color, size }) => <Text style={{ color, fontSize: size }}>🍕</Text>,
          }}
        />
        <Tab.Screen
          name="Cart"
          component={CartStack}
          options={{
            tabBarLabel: 'Корзина',
            // ушли с вкладки — стек сбрасывается к корзине: иначе после заказа
            // вкладка снова открывала экран прошлого заказа, а не корзину
            popToTopOnBlur: true,
            tabBarIcon: ({ size }) => <CartIcon size={size} />,
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileStack}
          options={{
            tabBarLabel: 'Профиль',
            tabBarIcon: ({ size }) => <Image source={require('../../assets/tab/profile.png')} style={{ width: size, height: size }} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  // значок «Главной»: белый квадрат с надписью SOLO
  soloIcon: {
    borderRadius: 6,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soloText: {
    color: '#111111',
    fontSize: 8,
    fontWeight: '800',
  },
  cartIconContainer: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    right: -12,
    top: -2, // выше — обрезается краем таб-бара
    backgroundColor: '#079b59',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
  },
});