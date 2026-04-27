export const academicCatalog = [
  {
    year: 4,
    program: 'Computer Science',
    subjects: [
      {
        id: 'hci',
        code: 'CS401',
        title: 'Human-Computer Interaction',
        shortName: 'HCI',
        description: 'Explore usability, design thinking, accessibility, and interaction design principles.',
        credits: 3,
        lessonsLabel: '4 Weekly Modules',
        isActive: true,
      },
      {
        id: 'cn',
        code: 'CS402',
        title: 'Computer Networks',
        shortName: 'Networks',
        description: 'Understand protocols, routing, architectures, and practical networking concepts.',
        credits: 3,
        lessonsLabel: 'Upcoming Content',
        isActive: false,
      },
      {
        id: 'se',
        code: 'CS403',
        title: 'Software Engineering',
        shortName: 'SE',
        description: 'Learn software lifecycle models, requirements, testing, and team delivery practices.',
        credits: 4,
        lessonsLabel: '6 Weekly Modules',
        isActive: false,
      },
    ],
  },
];

export const getSubjectsForYear = (studyYear) =>
  academicCatalog.find((entry) => entry.year === studyYear)?.subjects || [];
