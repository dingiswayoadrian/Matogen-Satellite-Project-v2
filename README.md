# Matogen Satellite Control System

A professional Angular application for satellite monitoring and management with enterprise-grade security and modern design.

## 🚀 Features

- **Authentication**: Clerk integration with Google sign-in
- **Satellite Management**: View all satellites and visible satellites with geolocation filtering
- **Interactive Map**: Leaflet-powered map with satellite positions and user location
- **Security Access**: Restricted "Spy Stuff" section for Matogen personnel only
- **Real-time Data**: Live satellite tracking with health monitoring
- **Responsive Design**: Modern dark theme with blue accents
- **Accessibility**: Full keyboard navigation and ARIA labels

## 🛠️ Tech Stack

- **Frontend**: Angular 20 + TypeScript
- **Styling**: TailwindCSS 3.4.11 with custom dark theme
- **Authentication**: Clerk with Google OAuth
- **Maps**: Leaflet for interactive satellite visualization
- **Build Tool**: Angular CLI with Vite
- **Package Manager**: npm

## 🏗️ Project Structure

```
src/
├── app/
│   ├── auth/                    # Authentication module
│   │   ├── login/              # Login component with Clerk integration
│   │   └── auth.routes.ts      # Auth routing
│   ├── satellites/             # Satellite management module
│   │   ├── all-satellites/     # All satellites view with search/sort/pagination
│   │   ├── visible-satellites/ # Geolocation-filtered satellites
│   │   └── satellites.routes.ts
│   ├── map/                    # Interactive map module
│   │   ├── map.component.ts    # Leaflet map with satellite markers
│   │   └── map.routes.ts
│   ├── spy/                    # Restricted access module
│   │   ├── spy.component.ts    # Classified information (Matogen only)
│   │   └── spy.routes.ts
│   ├── shared/                 # Shared utilities
│   │   ├── services/           # Auth, Satellite services
│   │   ├── guards/             # Route guards (auth, matogen)
│   │   ├── pipes/              # Coordinate formatting pipe
│   │   └── components/         # Layout component
│   └── dashboard/              # Main dashboard
├── environments/               # Environment configurations
└── styles.css                 # Global styles with dark theme
```

## ⚙️ Setup Instructions

### Prerequisites

- Node.js 18+ 
- npm 8+
- Modern web browser with geolocation support

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd matogen-satellite-control
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   
   The application uses the following environment variables:
   
   ```typescript
   // src/environments/environment.ts
   export const environment = {
     production: false,
     clerkPublishableKey: 'pk_test_bmVhcmJ5LW1vbGx1c2stNTQuY2xlcmsuYWNjb3VudHMuZGV2JA'
   };
   ```

   For production deployment, update `src/environments/environment.prod.ts` with your production Clerk keys.

### Development Server

```bash
npm start
# or
ng serve
```

Navigate to `http://localhost:4200`. The application will automatically reload when you make changes.

### Build for Production

```bash
npm run build
```

Build artifacts will be stored in the `dist/` directory.

### Running Tests

```bash
npm test
```

## 🔐 Authentication Setup

The application uses Clerk for authentication with the following configuration:

- **Client Key**: `pk_test_bmVhcmJ5LW1vbGx1c2stNTQuY2xlcmsuYWNjb3VudHMuZGV2JA`
- **Server Key**: `sk_test_QapjFD1nkZ6WgHpG4IGRh6GXRbjOLWUcV0YHIiqn7k` (backend only)
- **Provider**: Google OAuth integration
- **Redirect**: Automatic redirect to dashboard after successful login

### Access Levels

1. **Public**: Login page
2. **Authenticated Users**: Dashboard, Satellites, Map
3. **Matogen Personnel**: Additional access to "Spy Stuff" (emails containing "matogen")

## 🌍 Features Overview

### Dashboard
- Quick statistics overview
- Health monitoring summary
- Quick action links to main features

### Satellite Management
- **All Satellites**: Complete inventory with search, sort, and pagination
- **Visible Satellites**: Geolocation-filtered using haversine formula
- **Details Modal**: Complete satellite information on click
- **Health Status**: Visual indicators (green/red dots)
- **Constellation Tags**: Color-coded constellation chips

### Interactive Map
- **User Location**: Blue marker showing your current position
- **Satellite Markers**: Constellation-colored markers with health indicators
- **Toggle Views**: Switch between All and Visible satellites
- **Interactive Popups**: Detailed satellite information
- **Legend**: Color coding explanation
- **Unhealthy Satellites**: Special pulsing markers for unhealthy satellites

### Security Features
- **Route Guards**: Protect authenticated routes
- **Access Control**: Matogen-specific content restriction
- **Session Management**: Automatic login state handling

## 🎨 Design System

### Theme
- **Primary Colors**: Professional dark theme (#030712 background)
- **Accent Colors**: Blue primary (#3b82f6) with various shades
- **Typography**: Smaller fonts for enterprise feel (base: 0.875rem)
- **Spacing**: Consistent spacing scale
- **Components**: Custom utility classes for buttons, cards, inputs

### Accessibility
- **Keyboard Navigation**: Full keyboard support
- **ARIA Labels**: Comprehensive screen reader support
- **Focus Management**: Proper focus handling in modals
- **Color Contrast**: WCAG compliant color combinations

## 🗺️ Coordinate System

The application includes a custom Angular pipe for coordinate formatting:

```typescript
// Input: 40.7128 (latitude)
// Output: "40° 42' 46" N"

// Input: -74.0060 (longitude)  
// Output: "74° 0' 22" W"
```

## 📊 Data Management

### Satellite Data Structure
```typescript
interface Satellite {
  id: string;                    // Unique identifier
  displayName: string;           // Human-readable name
  constellation: string;         // Constellation membership
  health: 'healthy' | 'unhealthy'; // Operational status
  latitude: number;              // Position coordinates
  longitude: number;
  lastUpdated: Date;             // Last telemetry update
  altitude?: number;             // Orbit altitude (km)
  velocity?: number;             // Orbital velocity (km/s)
}
```

### Geolocation Filtering
The visible satellites feature uses the haversine formula to calculate distances and filter satellites within a specified radius of the user's location.

## 🚀 Deployment Options

### Azure Static Web Apps
1. Build the application: `npm run build`
2. Deploy the `dist/` folder to Azure Static Web Apps
3. Configure environment variables in Azure portal

### Vercel
1. Connect repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `dist/Matogen`
4. Configure environment variables in Vercel dashboard

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 4200
CMD ["npx", "http-server", "dist", "-p", "4200"]
```

## 🔧 Configuration

### TailwindCSS
Custom configuration includes:
- Dark theme as default
- Custom color palette
- Smaller font scale
- Enterprise-focused spacing
- Custom component classes

### Angular
- Standalone components architecture
- Lazy loading for all modules
- Modern Angular 20 features
- TypeScript strict mode

## 📝 Development Notes

### Adding New Satellites
Update the dummy data in `src/app/shared/services/satellite.service.ts`:

```typescript
private satellites: Satellite[] = [
  // Add new satellite objects here
];
```

### Adding New Constellations
Update the constellation colors in the satellite service:

```typescript
private constellationColors: ConstellationColor[] = [
  // Add new constellation with color mapping
];
```

### Extending Access Control
Modify the `matogenGuard` in `src/app/shared/guards/auth.guard.ts` to change access criteria.

## 🤝 Contributing

1. Follow Angular style guide
2. Use TypeScript strict mode
3. Maintain accessibility standards
4. Test all new features
5. Update documentation

## 📄 License

This project is for demonstration purposes. Please configure appropriate licenses for production use.

## 🆘 Support

For technical support or deployment assistance, please refer to:
- Angular documentation: https://angular.io/docs
- Clerk documentation: https://clerk.com/docs
- TailwindCSS documentation: https://tailwindcss.com/docs
