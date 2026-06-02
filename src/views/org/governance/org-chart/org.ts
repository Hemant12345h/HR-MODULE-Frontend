// src/org.ts

import type { OrgNode } from "../../../../compos/other/flowchart";

export const dummyOrg: OrgNode = {
  id: "ceo",
  name: "Aarav Menon",
  title: "Chief Executive Officer",
  dept: "Executive",
  location: "Chennai",
  email: "aarav@company.com",
  imageUrl:
    "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=256&h=256&fit=crop",
  reports: [
    {
      id: "cto",
      name: "Meera Iyer",
      title: "Chief Technology Officer",
      dept: "Technology",
      location: "Bengaluru",
      email: "meera@company.com",
      imageUrl:
        "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?w=256&h=256&fit=crop",
      reports: [
        {
          id: "eng-1",
          name: "Rohan Kumar",
          title: "Engineering Manager",
          dept: "Platform",
          location: "Hyderabad",
          email: "rohan@company.com",
          imageUrl:
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=256&h=256&fit=crop",
          reports: [
            {
              id: "eng-1a",
              name: "Sana Shaikh",
              title: "Senior Engineer",
              dept: "Platform",
              location: "Remote",
              email: "sana@company.com",
              imageUrl:
                "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=256&h=256&fit=crop",
            },
            {
              id: "eng-1b",
              name: "Vikram Das",
              title: "Engineer",
              dept: "Platform",
              location: "Remote",
              email: "vikram@company.com",
              imageUrl:
                "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=256&h=256&fit=crop",
            },
          ],
        },
        {
          id: "eng-2",
          name: "Nisha Rao",
          title: "Engineering Manager",
          dept: "Product Engineering",
          location: "Pune",
          email: "nisha@company.com",
          imageUrl:
            "https://images.unsplash.com/photo-1550525811-e5869dd03032?w=256&h=256&fit=crop",
          reports: [
            {
              id: "eng-2a",
              name: "Aditya Jain",
              title: "Frontend Engineer",
              dept: "Product",
              location: "Pune",
              email: "aditya@company.com",
              imageUrl:
                "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=256&h=256&fit=crop",
            },
          ],
        },
      ],
    },
    {
      id: "cfo",
      name: "Kavya Nair",
      title: "Chief Financial Officer",
      dept: "Finance",
      location: "Mumbai",
      email: "kavya@company.com",
      imageUrl:
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=256&h=256&fit=crop",
      reports: [
        {
          id: "fin-1",
          name: "Harish Patel",
          title: "Finance Manager",
          dept: "Finance",
          location: "Mumbai",
          email: "harish@company.com",
          imageUrl:
            "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=256&h=256&fit=crop",
        },
      ],
    },
    {
      id: "chro",
      name: "Priya Sharma",
      title: "Chief People Officer",
      dept: "HR",
      location: "Delhi",
      email: "priya@company.com",
      imageUrl:
        "https://images.unsplash.com/photo-1548142813-c348350df52b?w=256&h=256&fit=crop",
      reports: [
        {
          id: "hr-1",
          name: "Ananya Gupta",
          title: "HR Manager",
          dept: "HR",
          location: "Delhi",
          email: "ananya@company.com",
          imageUrl:
            "https://images.unsplash.com/photo-1524502397800-2eeaad7c3fe5?w=256&h=256&fit=crop",
        },
      ],
    },
  ],
};
