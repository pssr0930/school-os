import { useState } from 'react';
import { Flower2, Leaf, BookOpen } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

// Illustrative copy only. Replace with approved school feedback before removing the sample label.
const testimonials = [
  {
    name: 'Kavitha Rao', logo: Flower2,
    role: 'Principal',
    school: 'Marigold Grove School', students: '1,240',
    quote: 'I used to call each class for the morning count. Now I can see who’s in school',
    emphasis: 'before assembly ends.',
  },
  {
    name: 'Arjun Reddy', logo: Leaf,
    role: 'Class teacher',
    school: 'Rainleaf Academy', students: '680',
    quote: 'Once I’ve taken attendance, I can let parents know who’s absent and get straight to',
    emphasis: 'the first lesson.',
  },
  {
    name: 'Meera Nair', logo: BookOpen,
    role: 'Accounts officer',
    school: 'Blue Orchard High School', students: '920',
    quote: 'When a parent asks what’s still due, I can show them every payment and print a receipt',
    emphasis: 'while we talk.',
  },
];

export function Testimonials() {
  const [selected, setSelected] = useState(0);
  const reduced = useReducedMotion();
  return (
    <section id="testimonials" className="vh-stories" aria-labelledby="vh-stories-title">
      <motion.div className="vh-story-inner" initial={reduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .1 }}
        transition={{ duration: .65, ease: 'easeOut' }}>
        <h2 id="vh-stories-title">Sample schools & testimonials</h2>
        <div className="vs-schools" role="group" aria-label="Sample schools">
          {testimonials.map(({ school, logo: Icon }, i) => (
            <button key={school} aria-pressed={selected === i} onClick={() => setSelected(i)}>
              <Icon strokeWidth={1.4} /> <span>{school}</span>
            </button>
          ))}
        </div>
        <div className="vh-quotation" aria-hidden="true">“</div>
        <div className="vh-quotes" aria-live="polite" aria-atomic="true">
          {testimonials.map(({ name, quote, emphasis, school, students, role }, i) => (
            <figure key={name} aria-hidden={selected !== i}>
              <blockquote>{quote} <em>{emphasis}</em></blockquote>
              <figcaption>
                <strong>{name}</strong>
                <span>{role} · {school}</span>
                <span>{students} students · Sample school</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="vh-speakers" role="group" aria-label="Select a testimonial">
          {testimonials.map(({ name, role }, i) => (
            <button key={name} type="button" aria-pressed={selected === i}
              aria-label={`Show testimonial from ${name}, ${role}`} onClick={() => setSelected(i)}>
              <span aria-hidden="true">{name.split(' ').map(part => part[0]).join('')}</span>
              {role}
            </button>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
