import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getDatabaseConfig } from './config/database.config';
import { getAppConfig } from './config/app.config';
import { AuthModule } from './modules/auth/auth.module';
import { UserDao } from './common/dao/user.dao';
import { UserAccessTokenDao } from './common/dao/user-access-token.dao';
import { getJwtConfig } from './config/jwt.config';
import { UsersModule } from './modules/users/users.module';
import { LocationsModule } from './modules/locations/locations.module';
import { LocationDao } from './common/dao/location.dao';
import { FireSensorDao } from './common/dao/fire-sensor.dao';
import { SensorReadingDao } from './common/dao/sensor-reading.dao';
import { RoleDao } from './common/dao/role.dao';
import { RolesModule } from './modules/roles/roles.module';
import { FireSensorsModule } from './modules/fire-sensors/fire-sensors.module';
import { SensorReadingModule } from './modules/sensor-reading/sensor-reading.module';
import { MetricsMiddleware } from './modules/metrics/metrics.middleware';
import { MetricsModule } from './modules/metrics/metrics.module';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    LocationsModule,
    RolesModule,
    FireSensorsModule,
    SensorReadingModule,
    MetricsModule,
    ConfigModule.forRoot({
      envFilePath: '.env',
      load: [getDatabaseConfig, getAppConfig, getJwtConfig],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => {
        const databaseConfig = getDatabaseConfig();

        return {
          type: 'postgres',
          host: databaseConfig.host,
          port: databaseConfig.port,
          username: databaseConfig.username,
          password: databaseConfig.password,
          database: databaseConfig.database,
          entities: [
            UserDao,
            UserAccessTokenDao,
            LocationDao,
            FireSensorDao,
            SensorReadingDao,
            RoleDao,
          ],
          synchronize: false,
        };
      },
    }),
  ],
  providers: [MetricsMiddleware],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(MetricsMiddleware).forRoutes('*');
  }
}
