import React from "react";
import {
    Navbar,
    NavbarBrand,
    NavbarContent,
    NavbarItem,
    NavbarMenuToggle,
    NavbarMenu,
    NavbarMenuItem,
    Link,
    Button,
} from "@heroui/react";

import logoImage from "../assets/logo.png";

export default function Navigation() {
    const [isMenuOpen, setIsMenuOpen] = React.useState(false);

    const menuItems = [
        "Profile",
        "Dashboard",
        "Activity",
        "Analytics",
        "System",
        "Deployments",
        "My Settings",
        "Team Settings",
        "Help & Feedback",
        "Log Out",
    ];

    return (
        <Navbar
            onMenuOpenChange={setIsMenuOpen}
            maxWidth="xl"
            isBlurred={false}
            className="bg-gradient-to-b from-[#030303] via-[#030303]/80 to-transparent pb-8 pt-2 sm:pt-4 -mb-8 sm:-mb-10 pointer-events-none w-full"
            classNames={{
                base: "border-none",
                wrapper: "bg-transparent w-full max-w-[1280px] px-4 sm:px-6 flex flex-nowrap justify-between pointer-events-auto h-auto mt-0 sm:mt-2",
            }}
        >
            <NavbarContent className="pr-2 sm:pr-0">
                <NavbarMenuToggle
                    aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                    className="sm:hidden text-foreground ml-1"
                />
                <NavbarBrand>
                    <img src={logoImage} alt="DJS NOVA Logo" className="h-8 sm:h-10 w-auto object-contain" />
                </NavbarBrand>
            </NavbarContent>

            <NavbarContent className="hidden sm:flex gap-4" justify="center">
                <NavbarItem>
                    <Link color="foreground" href="#">
                        Features
                    </Link>
                </NavbarItem>
                <NavbarItem isActive>
                    <Link aria-current="page" href="#" className="font-semibold text-primary">
                        Events
                    </Link>
                </NavbarItem>
                <NavbarItem>
                    <Link color="foreground" href="#">
                        Schedule
                    </Link>
                </NavbarItem>
            </NavbarContent>

            <NavbarContent justify="end">
                <NavbarItem>
                    <Button as={Link} color="primary" href="#" variant="flat" className="font-medium text-sm sm:text-base px-3 sm:px-4">
                        Register Now
                    </Button>
                </NavbarItem>
            </NavbarContent>

            <NavbarMenu className="bg-[#030303]/98 backdrop-blur-xl pt-10 px-6">
                {menuItems.map((item, index) => (
                    <NavbarMenuItem key={`${item}-${index}`}>
                        <Link
                            className={`w-full ${index !== 2 && index !== menuItems.length - 1 ? "text-white/90 font-light" : ""}`}
                            color={
                                index === 2 ? "primary" : index === menuItems.length - 1 ? "danger" : "foreground"
                            }
                            href="#"
                            size="lg"
                        >
                            {item}
                        </Link>
                    </NavbarMenuItem>
                ))}
            </NavbarMenu>
        </Navbar>
    );
}
