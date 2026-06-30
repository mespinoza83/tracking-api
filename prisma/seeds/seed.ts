

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {

  console.log("🌱 Starting database seed...");

  /*
   * MODULES
   */

  const modulesData = [
    {
      name: "DASHBOARD",
      route: "/dashboard",
      icon: "LayoutDashboard"
    },
    {
      name: "CLIENTS",
      route: "/clients",
      icon: "Users"
    },
    {
      name: "PACKAGES",
      route: "/packages",
      icon: "Package"
    },
    {
      name: "TRACKING",
      route: "/tracking",
      icon: "MapPinned"
    },
    {
      name: "REPORTS",
      route: "/reports",
      icon: "BarChart3"
    },
    {
      name: "USERS",
      route: "/users",
      icon: "UserCog"
    },
    {
      name: "ROLES",
      route: "/roles",
      icon: "ShieldCheck"
    },
    {
      name: "SETTINGS",
      route: "/settings",
      icon: "Settings"
    },
    {
      name: "CATALOGS",
      route: "/catalogs",
      icon: "ListChecks"
    }
  ];

  for (const moduleData of modulesData) {

    await prisma.module.upsert({
      where: {
        name: moduleData.name
      },
      update: {},
      create: moduleData
    });
  }

  console.log("✅ Modules seeded");

  /*
   * PERMISSIONS
   */

  const permissionsData = [
    {
      code: "dashboard.view",
      description: "View dashboard"
    },

    {
      code: "clients.create",
      description: "Create clients"
    },
    {
      code: "clients.read",
      description: "Read clients"
    },
    {
      code: "clients.update",
      description: "Update clients"
    },
    {
      code: "clients.delete",
      description: "Delete clients"
    },

    {
      code: "packages.create",
      description: "Create packages"
    },
    {
      code: "packages.read",
      description: "Read packages"
    },
    {
      code: "packages.update",
      description: "Update packages"
    },
    {
      code: "packages.delete",
      description: "Delete packages"
    },

    {
      code: "tracking.read",
      description: "Read tracking"
    },
    {
      code: "tracking.update",
      description: "Update tracking"
    },

    {
      code: "reports.read",
      description: "Read reports"
    },
    {
      code: "reports.export",
      description: "Export reports"
    },

    {
      code: "users.create",
      description: "Create users"
    },
    {
      code: "users.read",
      description: "Read users"
    },
    {
      code: "users.update",
      description: "Update users"
    },
    {
      code: "users.delete",
      description: "Delete users"
    },

    {
      code: "roles.create",
      description: "Create roles"
    },
    {
      code: "roles.read",
      description: "Read roles"
    },
    {
      code: "roles.update",
      description: "Update roles"
    },
    {
      code: "roles.delete",
      description: "Delete roles"
    },

    {
      code: "settings.read",
      description: "Read settings"
    },
    {
      code: "settings.update",
      description: "Update settings"
    },

    {
      code: "catalogs.product-statuses.create",
      description: "Create product statuses"
    },
    {
      code: "catalogs.product-statuses.read",
      description: "Read product statuses"
    },
    {
      code: "catalogs.product-statuses.update",
      description: "Update product statuses"
    },
    {
      code: "catalogs.product-statuses.delete",
      description: "Delete product statuses"
    },

    {
      code: "catalogs.product-types.create",
      description: "Create product types"
    },
    {
      code: "catalogs.product-types.read",
      description: "Read product types"
    },
    {
      code: "catalogs.product-types.update",
      description: "Update product types"
    },
    {
      code: "catalogs.product-types.delete",
      description: "Delete product types"
    },

    {
      code: "catalogs.shipping-methods.create",
      description: "Create shipping methods"
    },
    {
      code: "catalogs.shipping-methods.read",
      description: "Read shipping methods"
    },
    {
      code: "catalogs.shipping-methods.update",
      description: "Update shipping methods"
    },
    {
      code: "catalogs.shipping-methods.delete",
      description: "Delete shipping methods"
    }
  ];

  for (const permissionData of permissionsData) {

    await prisma.permission.upsert({
      where: {
        code: permissionData.code
      },
      update: {},
      create: permissionData
    });
  }

  console.log("✅ Permissions seeded");

  /*
   * ROLES
   */

  const rolesData = [
    {
      name: "SUPER_ADMIN"
    },
    {
      name: "ADMIN"
    },
    {
      name: "LOGISTICS"
    },
    {
      name: "CLIENT"
    }
  ];

  for (const roleData of rolesData) {

    await prisma.role.upsert({
      where: {
        name: roleData.name
      },
      update: {},
      create: roleData
    });
  }

  console.log("✅ Roles seeded");

  /*
   * SUPER ADMIN ROLE
   */

  const superAdminRole = await prisma.role.findUnique({
    where: {
      name: "SUPER_ADMIN"
    }
  });

  const allPermissions =
    await prisma.permission.findMany();

  if (!superAdminRole) {
    throw new Error(
      "SUPER_ADMIN role not found"
    );
  }

  for (const permission of allPermissions) {

    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: permission.id
        }
      },
      update: {},
      create: {
        roleId: superAdminRole.id,
        permissionId: permission.id
      }
    });
  }

  console.log("✅ SUPER_ADMIN permissions assigned");

  /*
   * PERMISSION MODULE RELATIONS
   */

  const modules = await prisma.module.findMany();

  for (const permission of allPermissions) {

    const prefix = permission.code.split(".")[0]
      .toUpperCase();

    const module = modules.find(
      (item: any) => item.name === prefix
    );

    if (!module) {
      continue;
    }

    await prisma.permissionModule.upsert({
      where: {
        permissionId_moduleId: {
          permissionId: permission.id,
          moduleId: module.id
        }
      },
      update: {},
      create: {
        permissionId: permission.id,
        moduleId: module.id
      }
    });
  }

  console.log("✅ Permission-module relations seeded");

  /*
   * PRODUCT CATALOGS
   */

  const productStatuses = [
    "Ingresado",
    "En Transito",
    "Casillero",
    "Aduana",
    "Listo para Retiro",
    "Retirado",
    "Cancelado"
  ];

  for (const name of productStatuses) {
    await prisma.productStatus.upsert({
      where: { name },
      update: { isActive: true, deletedAt: null },
      create: { name }
    });
  }

  console.log("✅ Product statuses seeded");

  const productTypes = [
    "Electronico",
    "Cocina",
    "Cosmeticos",
    "Piezas de Autos"
  ];

  for (const name of productTypes) {
    await prisma.productType.upsert({
      where: { name },
      update: { isActive: true, deletedAt: null },
      create: { name }
    });
  }

  console.log("✅ Product types seeded");

  /*
   * SHIPPING METHODS
   */

  const shippingMethods = [
    {
      code: "AIR",
      name: "Aéreo",
      pricePerPound: 7.5
    },
    {
      code: "SEA",
      name: "Marítimo",
      pricePerPound: 3.5
    }
  ];

  for (const method of shippingMethods) {
    await prisma.shippingMethod.upsert({
      where: { code: method.code },
      update: {
        name: method.name,
        pricePerPound: method.pricePerPound,
        isActive: true,
        deletedAt: null
      },
      create: method
    });
  }

  console.log("✅ Shipping methods seeded");

  /*
   * SYSTEM SETTINGS
   */

  await prisma.systemSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      companyName: "Tracker Web",
      taxRate: 0,
      currency: "USD"
    }
  });

  console.log("✅ System settings seeded");

  /*
   * ADMIN USER
   */

  const hashedPassword =
    await bcrypt.hash("Admin123*", 10);

  const adminUser =
    await prisma.user.upsert({
      where: {
        email: "admin@tracking.com"
      },
      update: {},
      create: {
        name: "System Administrator",
        email: "admin@tracking.com",
        password: hashedPassword
      }
    });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: superAdminRole.id
      }
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: superAdminRole.id
    }
  });

  console.log("✅ Admin user seeded");

  console.log("🎉 Seed completed successfully");
}

main()
  .catch(error => {

    console.error(error);

    process.exit(1);
  })
  .finally(async () => {

    await prisma.$disconnect();
  });
