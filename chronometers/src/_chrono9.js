import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { select } from 'd3-selection';
import * as  Vec2D from 'victor';


const dateScale = d3.scaleLinear(); //.domain([1500, 1950]).range([0, 900])

/// -- this is the entire shape 
// -- we need to draw each phase as an indivdual shapes 
// - i.e. ThiS becomes ONE path.. 
// use 


const ChronoShape = ({ datainit, layout, shapeType, shapeAlpha, handleRollOver, handleRollOut, pathType, date, dateRange, dateRangeLine, title, theme, yoff}) => {
      let svgRef = useRef(null);



      let innerR = 300; // inner radius is 'home' (RO)
      let lineLength =  1*Math.PI*innerR ; // to match curve length 

      lineLength = 2000;

      let cx = 1000; // lineLength/2;
      let cy = 0; // 
      let duration = 2000;
      let rInc = 50; 

      //let startYr = '1840'
      //let endYr = '1860'
      let startYr = dateRange[0]; // 1841; ; 
      let endYr =   dateRange[1]; // 1860; // for line - fan uses 'date' 

      let endYrAngle;// =  parseInt (1900, 10); // '1860'

      let startDate = new Date (`${startYr}-01-01`); //("1841-09-27"); // ("1841-11-22")
      let endDate =   new Date (`${endYr}-01-01`); //("1851-12-31")
      let endAngleDate; //  = new Date (`${endYrAngle}-01-01`); //("1851-12-31");//("1842-09-27")
      
      // use this to move the arc.. 
      let angleOff = -90 //180; // angle offset for drawing circle

      //let angleOffState = useState (-90)

     const [angleOffState, setAngleOffState] = useState(-90)


      let startDateLine = new Date (`${dateRangeLine[0]}-01-01`); //("1841-09-27"); // ("1841-11-22")
      let endDateLine =   new Date (`${dateRangeLine[1]}-01-01`); //("1851-12-31")


      //let shapeAlpha = 1;


      // -- date is in US format --  (YYYY-MM-DD)
      const parseDate = d3.timeParse("%d-%m-%y");
      const drawScaleLineRef =  useRef (d3.scaleTime()
                               .domain([startDateLine, endDateLine])
                               .range([0, lineLength]));

      const dateScaleAngleRef =  useRef (d3.scaleTime());
                                // .domain([startDate, endAngleDate])
                                // .range([0,  -360])); // -180 // one year is 360 degrees 

      const cycleYrAngleRef =  useRef (d3.scaleLinear( ))

      let points = useRef ([]); // the set of points to draw and to join... 

      const [data, setData] = useState(datainit) // this is the data that get 


      const [spanShape, setSpanShape] =   useState([ ]); // the outer shape values (2 lines)
      const [spanLocs, setSpanLocs] = useState([ ]) // the xy values 

      // the overall curve
      const [curvePoints, setCurvePoints] = useState([ ])
      const [eventPoints, setEventPoints] = useState([ ])

      // year cycle points 
      const [yrCycle, setYrCycle]= useState([])


      let yrAngleRef = useRef(0)


      // -- colour theme -- // 
      let colList0 = ['SteelBlue',  'LightSkyBlue', 'darkblue'];
      let colList1 = ['Crimson', 'OrangeRed', 'Gold'];
      let colList2 = ['silver', 'silver', 'silver']
      let colList3 = ['Green', 'Blue', 'Black']
      let colTheme = [ ];
      if (theme == 'blue')   colTheme = colList0; 
      if (theme == 'red')    colTheme = colList1
      if (theme == 'silver')    colTheme = colList2

     // -- TEST EVENT 

   useEffect(() => {


        const handleClick = (event) => {
          if (svgRef.current && !svgRef.current.contains(event.target)) {
            spanShapeClickRestore();



          }  else { 

            setAngleOffState(prevAngleOffState => prevAngleOffState + yrAngleRef.current);

          }
        };

         document.addEventListener('click', handleClick);
        // Cleanup the event listener on component unmount
        return () => {
          document.removeEventListener('click', handleClick);
        };
    }, []);



    useEffect( ( ) => { 
            cycleYrAngleRef.current.domain([0, yrCycle.length]).range ([0, 360])
            //console.log ("year cycle data = ", yrCycle)
            if (layout == "fan") drawYrCycleLines(0.2);
            if (layout == "line") drawYrCycleLines(0);

         }, [yrCycle]) 

     useEffect( ( ) => { 
            datainit.forEach (d => d.scale = 1) // add a scale value to the data
            setData (datainit)
        }, []) //

  
      useEffect(() => { 
        console.log ("angle offset : ", angleOffState)
        //console.log ("date = ", date, " start Yr", startYr);
        let yrCycleTemp = [ ]
        for (let i=0; i<date; i++) { 
            let obj = {id: i, yr: startYr+i}
            yrCycleTemp.push(obj)
        }
        setYrCycle(yrCycleTemp)

        // set year angle (360/date)
        yrAngleRef.current = 360/date; 
        //console.log ('yr angle ', yrAngleRef.current)


        endYrAngle = parseInt (startYr+date, 10) // parse int into string
        endAngleDate = new Date (`${endYrAngle}-01-01`)
        
        // -- update endAngle Date
        dateScaleAngleRef.current.domain([startDate, endAngleDate]).range ([0, 360])

        // --- // 
        if (layout =="compress") { 
            //points.current = convertToCompressPoints(data); // covert ready to draw with
            // drawCentreCircle(1)
            // drawBaseLine(1)
            // drawLabels( 1)
        }

        if (layout == "line") { 
            points.current = convertToLinearPoints(data); // covert ready to draw with
            //console.log ("points = ", points.current)
            drawCentreCircle(0)
            drawBaseLine(1)
            drawLabels(1)
            drawDateLines(1)

        }

        // --- // 
        if (layout == "fan") { 
            console.log ("Draw FAN")
            points.current = convertToAngles(data); // covert ready to draw with
            drawCentreCircle(0.4)
            drawBaseLine(0)
            drawLabels(0)
            drawDateLines(0)

        }

        // ----------- // 
        //drawBasePoints( ); // the points on the baseline
        drawDots( );

        // -- set the 'tweens' - inbetween points -- 
        let spanshape_temp = updateSpanShapePoints( ); // the 'skeleton lines'
        //console.log ("span shape temp = ", spanshape_temp)
        //let eventPoints_temp = updateEventPoints( );
        let eventPoints_temp = points.current.map (d => d.events)


        let spanLocs_temp = updateTweenLocPoints(spanshape_temp) // , eventPoints_temp)

        //console.log ("outline locs ", spanLocs_temp)

        setSpanShape (spanshape_temp)
        setSpanLocs (spanLocs_temp)
        setEventPoints (eventPoints_temp)

        let curvesPoints_temp = setTweenCurvePoints (spanshape_temp)
        setTweenCurvePoints (spanshape_temp)
        

        setCurvePoints (curvesPoints_temp)
        //console.log ('spanshape  ', spanshape_temp)
        //console.log ('spanlocs ', spanLocs_temp)
        //console.log (' points ', points.current)

        // -- angleOffState is the offset for this circle.. 
      }, [data, layout, shapeType, shapeAlpha, pathType, date, angleOffState])

      // --// 
      useEffect(() => { 
        //console.log ("span locs ", spanLocs)
        //drawYrCycleLines(0.5);

        drawSpanShape( ); // spanLocs (the shape)
        drawEventPoints( );
        //drawSpanLocs( ); // tweens (the lines)

      }, [spanShape, spanLocs, eventPoints])

      useEffect(() => { 
        //console.log ('curve points = ', curvePoints.points)
         if (curvePoints.points != undefined) {
         drawCurvePoints( )
         } 

      }, [curvePoints])



      // -------------------------- //
      // convert data to different shape
      function convertToLinearPoints (data) { 
            let p = [ ]; 

            data.forEach ((d, i) => { 

               drawScaleLineRef.current.range([0, lineLength*d.scale]);//d.scale]);

               let x_start; 
               let x_end; 
               let prev; 

 
               let start = drawScaleLineRef.current (new Date(d.date_from)); 
               let end = drawScaleLineRef.current (new Date(d.date_to));
               let span = end - start; 
               // 
               if (i==0) prev =  start; //
               if (i>0)  prev = p[i-1].b1[0]; //the end of the last one
               // 
               x_start= prev; 
               x_end= x_start + span;

             

                //let x0 = dateScaleRef.current (d.date_from);// d.x0; 
                let x0_date = x_start; // drawScaleLineRef.current (new Date(d.date_from));
                let y0 = innerR; //d.innerH; 
                //let x1 = dateScaleRef.current (d.date_to);// d.x1; 
                let x1_date = x_end; //drawScaleLineRef.current (new Date(d.date_to));
                let y1 = innerR + d.dist; 
                // [x0, y0], [x0, y1], [x1, y0], [x1, y1]
                let obj = toPointObjRect(x0_date, y0, x1_date, y1)

                // end points --extensions -- // 
                let e0x = x0_date
                let e0y = innerR + d.dist * 1.5;

                // -- event lines -- // 
                let eventLines = [ ];
                if (d.events != null) { 
                    d.events.forEach ( event => { 
                        // set the position of the event lines - subject to the shapeType. 
                        // console.log ("event ", shapeType) ;// arc or sine -- 

                        // what is the full distance between points. 
                        let spanDist = x_end - x_start; 
                        let sineWaveScale = d3.scaleLinear().domain([0, spanDist]).range([0, 180]);
                       
                        // -- console.log ("event = ", event)
                        let event_x =  drawScaleLineRef.current (new Date(event.date));
                        let xpos = event_x - start; // xpos WITHIN the span

                        // -- convert xpos to a (sine)value between 0 and 180 -- //
                        let eSineAngle = sineWaveScale (xpos);  
                        let amp = d.dist; 
                        //console.log ('spanDist = ', spanDist, ' xpos = ', xpos, ' eventAngle ', eSineAngle);
                        let sineH = (Math.sin (toRadians (eSineAngle))* amp) ;//  + 100; (min amt for curve)
                        
                        let h = shapeType  == 'sine' ? sineH + 0 : d.dist + 0; 
                        // ----------------------- //

                        let ex0 = x_start + xpos;   // relative to previous points.
                        let ey0 = innerR;
                        let ex1 = x_start + xpos; 
                        let ey1=  innerR  + d.dist; 

                        let startLoc = [ex0, ey0]
                        let endLoc  =  [ex1, ey1 + event.dist];

                        eventLines.push ( { id: d.id, startLoc: startLoc, endLoc: endLoc, data: event, angle: -90, mag: endLoc[1]-startLoc[1] }) 

                    })
                }



                // add base points and extended points
                obj.b0 = [x0_date, 0];
                obj.b1 = [x1_date, 0]
                obj.e0 = [e0x, e0y]
                obj.a0 = -90
                obj.a1 = -90

                obj.type = d.phase_type
                obj.h = d.dist
                obj.d0 = d.date_from
                obj.d1 = d.date_to

                obj.id = d.id

                obj.events = eventLines


                p.push (obj)
            })

            return p;

      }

      function convertToCompressPoints (data) { 
            let p = [ ]; 

            data.forEach (d => { 
                //let x0 = dateScaleRef.current (d.date_from);// d.x0; 
                let x0_date = 0;// drawScaleLineRef.current (new Date(d.date_from));
                let y0 = innerR; //d.innerH; 
                //let x1 = dateScaleRef.current (d.date_to);// d.x1; 
                let x1_date = 0; //  drawScaleLineRef.current (new Date(d.date_to));
                let y1 = innerR + d.dist; 
                // [x0, y0], [x0, y1], [x1, y0], [x1, y1]
                let obj = toPointObjRect(x0_date, y0, x1_date, y1)

                // end points --extensions -- // 
                let e0x = x0_date
                let e0y = innerR + d.dist * 1.5;

                // add base points and extended points
                obj.b0 = [x0_date, 0];
                obj.b1 = [x1_date, 0]
                obj.e0 = [e0x, e0y]
                obj.a0 = -90
                obj.a1 = -90

                obj.type = d.phase_type
                obj.h = d.dist
                obj.d0 = d.date_from
                obj.d1 = d.date_to

                obj.id = d.id


                p.push (obj)
            })

            return p;

      }
   
      function convertToAngles ( data ) { 
              // for each point... get the angle 
              let p = [ ];

              data.forEach ((d, i) => { 
                    // convert each date to an angle... use a factor to scale this.. 
                    // -- start and end angle
                    // -- add 180 - so that the angles start facing left (<--) instead of right (-->)
                    // sort angles from dates.. 
                    let a0_date = dateScaleAngleRef.current (new Date(d.date_from))+angleOffState; //d.x0; // start angle 
                    let a1_date = dateScaleAngleRef.current (new Date(d.date_to))+angleOffState; // d.x1 // end angle 


                    // get the previous angle. 
                    // - each object as a0 and a1  
                    // - to start - use normal process 
                    // - after this: the start angle is the previous end angle. 

                    // - this will allow us to alter the span of indivdiual lines -- // 
                    dateScaleAngleRef.current.range([0, 360*d.scale]);

                    let a0_new = 0;  
                    let a1_new = 0;                     
                
                    let  a_start = dateScaleAngleRef.current (new Date(d.date_from)) + angleOffState; 
                    let  a_end   = dateScaleAngleRef.current (new Date(d.date_to))  +  angleOffState; // d.x1 // end angle 
                    let  a_span = a_end - a_start; 
                    let prevAngle;

                    if (i==0) prevAngle = a_start; // dateScaleAngleRef.current (new Date(d.date_from))+  angleOff; //d.x0; // start angle 
                    if (i> 0) prevAngle = p[i-1].a1; // prev object end angle

                    a0_new = prevAngle; 
                    a1_new = a0_new + a_span ; 

                    a0_date += 90
                    a1_date += 90

                    let x0 = 0;
                    let y0 = 0
                    let x1 = 0
                    let y1 = 0
         

                    // -- Use vectors.. for two lines..
                    // base vector 
                    x0 = Math.cos  (toRadians(a0_new)) 
                    y0 = Math.sin  (toRadians(a0_new)) 
                    x1 = Math.cos  (toRadians(a1_new))  
                    y1 = Math.sin  (toRadians(a1_new)) 
                    // --- // 
                    let v0 = new Vec2D(x0, y0)
                    let v1 = new Vec2D(x1, y1)

                    // -- set the 
                    // -- scale to different lengthts;
                    // -- home  

                    let baseR = innerR; // innerR can change if angles are > than 360
                    //console.log ("angle 0 = ", a0_date, ' to ', "angle 1 ", a1_date);


                    let r0 = baseR; // d.innerH; // inner r  (home / base)
                    let h0 =  v0.clone().multiply(new Vec2D  (r0, r0)) 
                    let h1 =  v1.clone().multiply(new Vec2D  (r0, r0)) 

                    // -- outer
                    let r1 = baseR + d.dist; // outer r
                    let out0 = v0.clone().multiply(new Vec2D  (r1, r1)) 
                    let out1 = v1.clone().multiply(new Vec2D  (r1, r1)) 


                    // -- extent - extend the line --  
                    let r2 = baseR + d.dist* 1.5; // extend.
                    let ex0 = v0.clone().multiply(new Vec2D  (r2, r2) ) 
                    let ex1 = v1.clone().multiply(new Vec2D  (r2, r2)) 


                    // --add the EVENT lines.. 
                    let eventLines = [ ];
                    if (d.events != null) { 
                        d.events.forEach ( event => { 
                            //console.log ("event =", event)
                            let event_angle = dateScaleAngleRef.current (new Date(event.date))  + angleOffState; 
                            let event_angle2 = dateScaleAngleRef.current (new Date(event.date)) ; 

                            // get angle relative to start.. 
                            let diff = event_angle - a_start;  
                            let e_angle = a0_new + diff; 

                            // get the full span
                            let angleSineScale = d3.scaleLinear().domain([a_start, a_end]).range([0, 180]);
                            let eSineAngle = angleSineScale(event_angle)
                            let sineH = Math.sin (toRadians (eSineAngle)) * d.dist;

                            let h =  sineH; //event.dist; // shapeType == 'sine' ?  sineH + event.dist : d.dist + event.dist;

                            // -------------------------------------- //
                            eventLines.push (addEventLine_Angle(d.id, e_angle, r0, r0+h, event)); // also add the data?? 

                        })
                    }

                    // base - home (p0) - outer (p1) -- exten (e0)
                    // base - home (p1) - outer (p2) -- exten (--)

                    let obj = { 
                          // angles
                          a0: a0_new, // a0_date,
                          a1: a1_new, // a1_date, 
                          // 
                          b0: [cx, 0],
                          b1: [cx, 0],
                          //
                          p0: [h0.x+cx,     h0.y], 
                          p1: [out0.x+cx,   out0.y], 
                          p2: [h1.x+cx,     h1.y], 
                          p3: [out1.x+cx,   out1.y],
                          //
                          e0: [ex0.x+cx,    ex0.y],
                          // type 
                          type: d.phase_type,
                          // dist 
                          h: d.dist,
                          d0: d.date_from,
                          d1: d.date_to,
                          // id 
                          id: d.id,
                          // event lines 
                          events: eventLines
                          
                    }
                
                   p.push (obj)
              })
              // 
              return p;
      }

      function addEventLine_Angle( id, angle, innerR, outerR, data) { 
        // get the date - convert to angle. 
        // get the innerR // get the outerR -- // could use a vector and scale it...
        let x0 = Math.cos  (toRadians(angle)) * innerR + cx;
        let y0 = Math.sin  (toRadians(angle)) * innerR + cy
        let x1 = Math.cos  (toRadians(angle)) * outerR + cx
        let y1 = Math.sin  (toRadians(angle)) * outerR + cy;
        //let v0 = new Vec2D(x0, y0)
        let startLoc = [x0, y0]
        let endLoc  =  [x1, y1];

        return { id: id,  startLoc: startLoc, endLoc: endLoc, data : data, angle: angle, mag: outerR-innerR}

      }

      // -------------------------- //

      // update points.. 

      function drawPoints ( ) { 
        // -- the corner points of the basic rectangle -- //
        let r = 15;
        let col = 'red' 
        let col2 = 'orange'
            d3.select(svgRef.current)
                    .selectAll('.point0')
                    .data (points.current)
                    .transition( )
                    .duration(duration)
                    .attr('cx', d => d.p0[0])
                    .attr('cy', d => d.p0[1])
                    .attr ('r', r)
                    .attr ('fill', col)


            d3.select(svgRef.current)
                    .selectAll('.point1')
                    .data (points.current)
                    .transition( )
                    .duration(duration)
                    .attr('cx', d => d.p1[0])
                    .attr('cy', d => d.p1[1])
                    .attr ('r', r)
                    .attr ('fill', col2)


            d3.select(svgRef.current)
                    .selectAll('.point2')
                    .data (points.current)
                    .transition( )
                    .duration(duration)
                    .attr('cx', d => d.p2[0])
                    .attr('cy', d => d.p2[1])
                    .attr ('r', r)
                    .attr ('fill', col)



            d3.select(svgRef.current)
                    .selectAll('.point3')
                    .data (points.current)
                    .transition( )
                    .duration(duration)
                    .attr('cx', d => d.p3[0])
                    .attr('cy', d => d.p3[1])
                    .attr ('r', r)
                    .attr ('fill', col2)

      }

      function drawBasePoints ( ) { 

            let r = 12; 

            d3.select(svgRef.current)
                    .selectAll('.base0')
                    .data (points.current)
                    .transition( )
                    .duration(duration)
                    .attr('cx', d => d.b0[0] )
                    .attr('cy', d => d.b0[1])
                    .attr ('r', r)

             d3.select(svgRef.current)
                    .selectAll('.base1')
                    .data (points.current)
                    .transition( )
                    .duration(duration)
                    .attr('cx', d => d.b1[0] )
                    .attr('cy', d => d.b1[1])
                    .attr ('r', r)

      }

      // ---- //

      function drawPathShape( ) { 
             d3.select(svgRef.current)
                    .selectAll('.pathshape')
                    .data (points.current)
                    .transition( )
                    .duration(duration)
                    .attr ('d', d => { 
                        //console.log ("path data = ", d) 
                        let x0 = 10;
                        let y0 = 10
                        // p0[0,1], p1[0,1], p2[0,1], p3[0,1] p4[0,1]
                        //return `M 10 10 H 90 V 90 H 10 L 10 10`
                        //return `M 10 10 l 90 0 l 0 90 l -90 0 Z` // a line move, lineto, lineto, z to complete
                        return `M ${d.p0[0]} ${d.p0[1]} L ${d.p2[0]} ${d.p2[1]} L ${d.p3[0]} ${d.p3[1]} L ${d.p1[0]} ${d.p1[1]} Z`
                        //return `M ${x0} ${y0} H 90 V 90 H 10 L 10 10`
                    })
                    .attr('stroke', 'lightgray')
                    .attr('fill', d => { 
                        //console.log ("d =", d.type)
                        return d.type === "repair" ?  "OrangeRed"  : d.type === "out" ? "Gold" : d.type === "checking" ? "darkblue" : "darkblue";

                    })
                    .attr('opacity', 0.6)


      }


      function drawDateLines (alpha ) { 
          // draw line from b0 p0 and b1 to p2

          // d3.select(svgRef.current)
          //     .selectAll('.dateline')
          //     .data (points.current)
          //     .transition( )
          //     .duration(duration)
          //     .attr('x1', d => d.p0[0])
          //     .attr('y1', d => d.p0[1])
          //     .attr('x2', d => d.e0[0])
          //     .attr('y2', d => d.e0[1])
          //     .attr('opacity', alpha)
          //     .attr('stroke-width', 0.5)

          // // -- thin line -- 
          // d3.select(svgRef.current)
          //     .selectAll('.thinline')
          //     .data (points.current)
          //     .transition( )
          //     .duration(duration)
          //     .attr('x1', d => d.b1[0])
          //     .attr('y1', d => d.b1[1])
          //     .attr('x2', d => d.p3[0])
          //     .attr('y2', d => d.p3[1])
          //     .attr('opacity', alpha)
          //     .attr('stroke-width', 0.5)


          d3.select(svgRef.current)
              .selectAll('.thinline2')
              .data (points.current)
              .transition( )
              .duration(duration)
              .attr('x1', d => d.b0[0])
              .attr('y1', d => innerR) //d.b0[1])
              .attr('x2', d => d.p1[0])
              .attr('y2', d => innerR- 200) //d.p1[1])
              .attr('opacity', alpha)
              .attr('stroke-width', 0.5)


      }

      function drawLabels ( alpha) {


        d3.select(svgRef.current)
              .selectAll('.label')
              .data (points.current)
              .transition( )
              .duration(duration)
              .attr('transform', (d, i)=> {
                let dx = 0
                if ((i%2) == 0) dx = 200 
                if ((i%2) == 1) dx = 280 

                // translate (to 0, 0) -> rotate -> translate along (rotated) x axis
                return `translate(${d.p0[0]}, ${d.p0[1]}) 
                        rotate(${d.a0}) 
                        translate(${dx}, 0)`

               })
              .attr('opacity', alpha)
              .attr('fill', theme)
    


      }

      // -- draw entry points -- // 
      function drawDots ( ) { 

            d3.select(svgRef.current)
                .selectAll ('.datadot')
                .data(points.current)
                .transition( )
                .duration(duration)
                .attr('cx', d => d.p0[0] )
                .attr('cy', d => d.p0[1])
                .attr('fill', theme)
                .attr ('r', 6)
                .attr('opacity', 0.8)

      } 


      function drawCentreCircle(alpha) { 
            d3.select(svgRef.current)
                    .selectAll('.radius')
                    .transition( )
                    .duration(duration)
                    .attr('cx', cx)
                    .attr('cy', 0)
                    .attr ('r', innerR)
                    .attr ('fill', 'none')
                    .attr ('opacity', alpha)

      }

      function drawBaseLine(alpha) { 
            d3.select(svgRef.current)
                    .selectAll('.baseline')
                    .transition( )
                    .duration(900)
                    .attr('x1', -200)
                    .attr('x2', lineLength)
                    .attr ('opacity', alpha)

      }


      function drawYrCycleLines (alpha ) { 
             d3.select(svgRef.current)
              .selectAll('.yrcycleline')
              .data (yrCycle)
              .transition( )
              .duration(duration)
              .attr('transform', (d, i)=> {

                let angle = cycleYrAngleRef.current (i); 
                return `translate(${1000}, ${0}) 
                        rotate(${angle}) `

               })
              .attr('opacity', alpha)



      }

       // -- CREATE THE INBETWEEN VALUES for the shape (the lines that construct the shape)
      function updateSpanShapePoints ( ) { 
          let p = [ ]; 

          let sineInnerOff = 0.0; // amt to offset inner sine shape (0 to 1.0)
          let angleRes = 1; // angle resolution (np. of sub lines) -- does this change anything ? 
          let monthInt = 1; // monthly interval -- 
          let monthIntEvent = 30; 




          // -- 
          points.current.forEach (d => { 
                let a0 = d.a0; 
                let a1 = d.a1; 
                let type = d.type
                // ------------ // 
                let date1 = new Date (d.d0); // ("2023-01-01");
                let date2 = new Date (d.d1); // ("2023-04-01");

                // get the span type - 
                //console.log ('span type = ', d.type)
                let phasetype = d.type; // e.g. out / repair / check

                // -- // 
                let shapeProps = [ ]; // 2d array of x values - could be 1 array or more than one (if there are events)
                // IGNORE EVENTS if FAN??? 
                //if (d.events.length > 0 ) { 
                if (d.events.length > 0 && layout=="line") { 
                    for (let i=0; i<d.events.length; i++) {
                        let thisDate; 
                        let prevDate; 
                        
                        let thisX
                        let prevX; 

                        let thisAngle; 
                        let prevAngle; 

                        let startHeight = 0;
                        let endHeight = 0; 


                        //let base= 0;


                        if (i==0) {
                            prevDate = date1;
                            thisDate = new Date (d.events[i].data.date)
                            prevX = d.p0[0]
                            thisX  = d.events[i].startLoc[0]

                            startHeight = 0; // check this (base line)
                            endHeight = d.events[i].mag; // d.events[i].endLoc[1]; // -innerR

                            thisAngle = d.events[i].angle;
                            prevAngle = a0;

                            thisAngle = d.events[i].angle;
                            prevAngle = a0
                        } 
                        if (i>0) { 
                            thisDate = new Date (d.events[i].data.date)
                            prevDate = new Date (d.events[i-1].data.date)

                            thisX  = d.events[i].startLoc[0]
                            prevX = d.events[i-1].startLoc[0]

                            startHeight = d.events[i-1].mag; //d.events[i-1].endLoc[1]; // check this (base line)
                            //endHeight = d.events[i].endLoc[1] - d.events[i-1].endLoc[1]
                            endHeight = d.events[i].mag; // d.events[i].endLoc[1]; // - d.events[i-1].endLoc[1]
                            //base = d.events[i-1].endLoc[1]-innerR

                            // get the values
                            thisAngle = d.events[i].angle;
                            prevAngle = d.events[i-1].angle

                        }

                        // get interval count and line count -- // 
                        let intervalCount =  calculateIntervals (prevDate, thisDate, monthIntEvent); // 
                           // V1 - use same number of points 
                        let lineCount =  intervalCount*angleRes; 

                        // 
                        let angleInc = 180.0 / (lineCount)
                        let percentInc = 1 / lineCount; 


                        let xTweens= lerp (prevX, thisX, intervalCount*angleRes); // in-between x pos
                        let tweenAnglesEvents = lerp (prevAngle, thisAngle, intervalCount*angleRes)
                        // Add array of Slope heights (lerp from to )

                        let slopeTweens = lerp (startHeight, endHeight, intervalCount*angleRes)

                        let obj = ({
                                points:xTweens, 
                                fanAngles:tweenAnglesEvents, 
                                angleInc: angleInc, 
                                percentInc: percentInc, 
                                startHeight: 0, 
                                endHeight: endHeight, 
                                slopeTweens: slopeTweens,
                                //base: base, 
                                type:'event',
                                phasetype: phasetype

                            })

                        shapeProps.push (obj)

                    }
                    // -- LINK THE FINAL EVENT TO THE END POINT -- // 

                    let prevDate = new Date (d.events[d.events.length-1].data.date)
                    let thisDate = date2;
                    let prevX  =  d.events[d.events.length-1].startLoc[0]
                    let thisX  = d.p2[0];
                   // let startHeight = 
                    let endHeight = 0
                    let startHeight = d.events[d.events.length-1].mag;

                    let thisAngle = a1; 
                    let prevAngle = d.events[d.events.length-1].angle;


                    let intervalCount =  calculateIntervals (prevDate, thisDate, monthIntEvent); // 
                    let lineCount =  intervalCount*angleRes; 
                    let angleInc = 180.0 / (lineCount)
                    let percentInc = 1 / lineCount; 
                    let xTweens= lerp (prevX, thisX, intervalCount*angleRes); // in-between x pos
                    let slopeTweens = lerp (startHeight, endHeight, intervalCount*angleRes)

                    let tweenAnglesEvents = lerp (prevAngle, thisAngle, intervalCount*angleRes)


                    let obj = ({
                        points:xTweens, 
                        angleInc: angleInc, 
                        fanAngles:tweenAnglesEvents, 
                        percentInc: percentInc, 
                        startHeight: 0, 
                        endHeight: endHeight, 
                        slopeTweens: slopeTweens,
                        type:'event',
                        phasetype: phasetype
                         })
                    shapeProps.push (obj)

   
                } else { 
                        //let monthIntSine = 1; 
                        // -- get no. of intervals -- //
                        let intervalCount =  calculateIntervals (date1, date2, monthInt); // how many groups of months -- 
                        let tweenPointsX = lerp (d.p0[0], d.p2[0], intervalCount*angleRes); // in-between x pos
                
                        let tweenAngles  = lerp (d.a0, d.a1, intervalCount*angleRes); // in-between angles.
                       
                        let lineCount =  intervalCount*angleRes; 
                        let angleInc =   180.0 / (lineCount); // this is SINE angle inc ()
                        let percentInc = 1 / lineCount; 

                        let slopeHeights = [ ];
                        

                        let obj = {
                            points: tweenPointsX,  
                            fanAngles: tweenAngles, 
                            angleInc: angleInc, 
                            percentInc: percentInc, 
                            startHeight: 0, 
                            endHeight:d.p1[1] - d.p0[1], 
                            slopeTweens : [],
                            type:'default',
                            phasetype: phasetype
                        }

                        shapeProps.push (obj)

                }

                // STUFF - TO REMOVE -- // 
                    // -- get no. of intervals -- //
                    // let intervalCount =  calculateIntervals (date1, date2, monthInt); // how many groups of months -- 
                    // let tweenPointsX = lerp (d.p0[0], d.p2[0], intervalCount*angleRes); // in-between x pos
            

                    // // V1 - use same number of points 
                    // let tweenAngles  = lerp (d.a0, d.a1, intervalCount*angleRes); // in-between angles.
                    // // V1 sine settings.
                   

                    // let lineCount = intervalCount*angleRes; 
                    // let angleInc =   180.0 / (lineCount);
                    // let obj = {points: tweenPointsX, angleInc: angleInc}

                    // shapeProps.push (obj)

                    // console.log ("xvalues = ", shapeProps)
                    // -------------------------------- // 

                    // -- V2 -- test for set spacing
                        // V2 use a set spacing between lines
                        //let spacing = 5; 
                        //let tweenPointsX= lerpByAmt (d.p0[0], d.p2[0], spacing); // keep a set x distance between all... 
                        //let tweenAngles = lerpByAmt (d.a0, d.a1, spacing); // in-between angles.

                        // V2 -use set spacing 
                        //let lineCount = (d.p2[0] - d.p0[0]) / spacing
                        //let lineCount = (d.a0 - d.a1) / spacing;
                        //let angleInc =  10; // 180.0 / (lineCount);


                    // -- a new test -- // get the spacings between events. 
                // -- what is the date range -- // 

                if (layout == 'line') { 
                    // calc sine values..for heights 
                    let sineAngle = 0;
                    let percentHeight =0;
                    let group = [ ];
                    // --- // 
                    // -- for each X Value array
                    for (let n=0; n<shapeProps.length; n++) { 

                        // ---------------- // 
                        sineAngle = 0;
                        percentHeight = 0;

                        let minHeight = shapeProps[n].startHeight;
                        let maxHeight = shapeProps[n].endHeight;

                        let startHeight = shapeProps[n].startHeight;
                        let endHeight  = shapeProps[n].endHeight
                        let baseHeight = shapeProps[n].base;

                        let lineType = shapeProps[n].type

                        // -- get the x values and calculate a height for each line -- // 

                        for (let i=0; i<shapeProps[n].points.length; i++) { 
                            let newx = shapeProps[n].points[i];//tweenPointsX[i]
                            let newy = d.p0[1]; 
                            let newH = d.p1[1] - d.p0[1];

                            // -- get slope heights
                            let slopeH = 0;
                            if (shapeProps[n].slopeTweens.length >0) slopeH = shapeProps[n].slopeTweens[i]

                            // -- calc a sinewave height -- //
                            let amp =  maxHeight; // newH ; // + 300; // Math.random( )* 100; (MAX amt)
                            let sineH = (Math.sin (toRadians (sineAngle))* amp) + minHeight;//  + 100; (min amt for curve)
    
                            sineAngle += shapeProps[n].angleInc ;// angleInc
                            //percentHeight += shapeProps[n].percentInc;
                            //console.log ("percentHeight ", percentHeight)
                            //console.log ('linetype = ', lineType)

                            let sineOrSlopeH = lineType == 'event' ? slopeH : sineH
                            // ---- // 
                            const endHeightToUse  =     shapeType == 'sine'  ?  sineOrSlopeH    :   newH;
                            const baseHeightToUse =     shapeType == 'sine' ?   0 : 0 ; // sineH*sineInnerOff : 0; 

                            const endHeightToUse_curve  =     sineOrSlopeH
                            const baseHeightToUse_curve =     sineOrSlopeH

         

                            // alter the objects so we have startLoc / endLoc curve
                            let obj = { 
                               startLoc: [newx, newy + baseHeightToUse],
                               endLoc: [newx, newy + endHeightToUse], //sineH or newH
                               startLoc_curve: [newx, newy + baseHeightToUse_curve],
                               endLoc_curve: [newx, newy + endHeightToUse_curve], //sineH or newH
                               phasetype: phasetype,
                               id: d.id
                            }

                            group.push (obj)

                        }

                    }


                    p.push (group)

            } 
                // ---------------------------- // 
                // -- IF FAN ---
              if (layout == 'fan') {
                    let group = [ ];
             
                    let sineAngle = 0;
                    let percentHeight =0;

                    for (let n=0; n<shapeProps.length; n++) { 

                            //console.log ("SHAPE PROPS ", shapeProps[n].fanAngles)

                        let minHeight = shapeProps[n].startHeight;
                        let maxHeight = shapeProps[n].endHeight;

                        let startHeight = shapeProps[n].startHeight;
                        let endHeight  = shapeProps[n].endHeight
                        
                        let baseHeight = shapeProps[n].base;
                        let lineType = shapeProps[n].type

                         for (let i=0; i<shapeProps[n].fanAngles.length; i++ ) { 
                      //     // for each angle. 
                      //     // get a vector line from base at angle. 
                          let angle = shapeProps[n].fanAngles[i]
                          let b0v = new Vec2D (d.b0[0], d.b0[1]); // base0 
                          let b1v = new Vec2D (d.b1[0], d.b1[1]); // base1 

                          let p0v = new Vec2D (d.p0[0], d.p0[1]); // p0 ()
                          let p1v = new Vec2D (d.p1[0], d.p1[1]); // p1 ()
                          let p2v = new Vec2D (d.p2[0], d.p2[1]); // p2 ()
                          
                          let diff = p0v.clone( ).subtract (b0v); // vector betwen base0 and p0

                      // //     // -- radius and height offset -- to alter the shape if need to draw multiple rotations -- i.e > 360 degrees 
                          let rOff = 0; // radius offset 
                          let hOff = 1; // height offset (%) 
                          
                          let hInc = 0.0; // heigh increment amt (%) (0 to 1)

                          let a = angle; //+ angleOff;
                          let rotationCount = Math.floor ( a / 361);

                          hOff = 1 + (hInc * rotationCount);
                          rOff = 200 * rotationCount ; // rOff - to move further from centre after multiple rotations..


                          let r_base = diff.magnitude( ); // + rOff ; // dist from base to bottom
                          let r_height = d.h * hOff ; // (max) height of line (from base to top)

                          // -- calc a sinewave for height -- //
                          let amp = r_height;
                          let sineH = Math.sin (toRadians (sineAngle))* amp; 
                          sineAngle += shapeProps[n].angleInc
                           percentHeight += shapeProps[n].percentInc;


                          // -- calcuate the slope height -- 
                        //  let slopeH = maxHeight*percentHeight //  * -1) + baseHeight; // + min height
                          let slopeH = 0;

                          if (shapeProps[n].slopeTweens.length >0) slopeH = shapeProps[n].slopeTweens[i]
                          let sineOrSlopeH = lineType == 'event' ? slopeH : sineH ; // 

                          // -- set the height to use --- 
                          const endHeightToUse = shapeType == 'sine' ? sineOrSlopeH : r_height;
                          const innerHeightToUse = shapeType == 'sine' ? 0 : 0;

                          // -- base point for the shape
                          let basex = (Math.cos (toRadians(angle)) * r_base) + b0v.x; // start x 
                          let basey = (Math.sin (toRadians(angle)) * r_base) + b0v.y; // start y 

                          // -- plot the two outer points -- //
                          // -- inner pos (inner dist from base)
                          let innerx = (Math.cos (toRadians(angle)) * innerHeightToUse) + basex; // start x 
                          let innery = (Math.sin (toRadians(angle)) * innerHeightToUse) + basey; // start y 
                          //et newH = r_base; 

                          // -- end pos (dist from base)
                          let endx = (Math.cos (toRadians(angle)) * endHeightToUse) + basex; 
                          let endy = (Math.sin (toRadians(angle)) * endHeightToUse) + basey; 

                          // -- create curve start / end loc that are always 
                          let innerx_curve = (Math.cos (toRadians(angle)) * innerHeightToUse) + basex; // start x 
                          let innery_curve = (Math.sin (toRadians(angle)) * innerHeightToUse) + basey; // start y 
                          //et newH = r_base; 

                          // -- end pos (dist from base)
                          let endx_curve = (Math.cos (toRadians(angle)) * sineH) + basex; 
                          let endy_curve = (Math.sin (toRadians(angle)) * sineH) + basey; 


                          let obj = { 
                             startLoc: [innerx, innery],
                             endLoc:   [endx, endy],
                             startLoc_curve: [innerx_curve, innery_curve],
                             endLoc_curve:   [endx_curve, endy_curve],
                            phasetype: phasetype,
                             id: d.id
                          }

                          //p.push(obj);
                          group.push (obj);

                        }

                      }


                  p.push (group)

            }
                // -------------------- // 

          })

          return p;
      } 

      // -- convert tween points to single array of locations 
      function updateTweenLocPoints (shapeLocs) { 

        let spanLocs = [ ]; 
        shapeLocs.forEach (item => { 
             //console.log ("shape item ", item)
             const startLocs = item.map (d => d.startLoc); 
             const endLocs = item.map (d => d.endLoc);
             const allLocs = [...startLocs, ...endLocs.reverse( )];

             const startLocs_curve = item.map (d => d.startLoc_curve); 
             const endLocs_curve =   item.map (d => d.endLoc_curve);
             const allLocs_curve = [...startLocs_curve, ...endLocs_curve.reverse( )];



             const obj = { id: item[0].id, locs: allLocs, curveLocs: allLocs_curve, phasetype: item[0].phasetype}
             spanLocs.push (obj); // (allLocs)
        })
       
        return spanLocs; 
      }




      // -- get the start - mid - end points for all of the points 
      function setTweenCurvePoints (shapeItems) { 

            // -- set the curve points -- 
            let points = [ ]; 

            // THIS - connects every item
            shapeItems.forEach ((item, i) => { 
                //console.log (" shape items ", item)
                points.push (item[0].startLoc_curve)
                for (let n =0; n<item.length; n++) { 
                    points.push (item[n].endLoc_curve)
                }
            })

            // return points

              // OR THIS -- (B)
              // how many items
              // tweenItems.forEach ((item, i) => { 
              //         let itemCount = item.length; 
              //         console.log ("item count = ", itemCount)
              //         let miditem = Math.floor (item.length/2)
              //         let startPoint = item[0].startLoc;
              //         let startPoint2 = item[0].endLoc;
              //         let midPoint = item[miditem].endLoc;
              //         let endPoint = item[item.length-1].startLoc;
              //         let endPoint2 = item[item.length-1].endLoc;

              //         let midstartPoint = item[13].endLoc;
              //         let midendPoint = item[40].endLoc;


              //         // let pObj = { 
              //         //      start: startPoint,
              //         //      mid: midPoint, 
              //         //      end: endPoint, 
              //         // }

              //         // convert to objects
              //         let start = {x: startPoint[0],  y: startPoint[1]};
              //         let mid =   {x: midPoint[0],    y: midPoint[1]};
              //         let end =   {x: endPoint[0],    y: endPoint[1]};

              //         let startmid = {x: midstartPoint[0],  y: midstartPoint[1]};
              //         let endmid = {x: midendPoint[0],  y: midendPoint[1]};


              //         // -- or add as flat array? 
              //         points.push  (startPoint); //(start) ; //(startPoint)
              //         points.push (midstartPoint)
              //         points.push  (midPoint); //(mid); // (midPoint)
              //           points.push  (midendPoint); //(mid); // (midPoint)

              //         points.push (midendPoint)
              //        // points.push (endPoint)




                //if (i == tweenItems.length-1) points.push (endPoint); //(end); // (endPoint); 

              // })

            // --REMOVE DUPLICATES FROM THE CURVE BEFORE DRAWING -- // 
            const stringifiedPoints = points.map(JSON.stringify);
            // --Use a Set to remove string duplicates
            const uniqueStringifiedPoints = [...new Set(stringifiedPoints)];
            // --Convert the unique stringified points back to arrays
            const uniquePoints = uniqueStringifiedPoints.map(JSON.parse);

            //console.log ("curve points  = ", points)
            //console.log ("unique points = ", uniquePoints)

            let obj = { points : uniquePoints, eventpoints: [ ], name : 'curve'}
            return obj;
            //return points;

      }


      function updateEventPoints( ) { 
           let eventpoints = points.current.map (d => d.events)
           return eventpoints;
      }


      // DRAW TWEEN (SPAN) -- 
      function drawSpanShape ( ) { 
            let r = 5;
            // -- entire shape (all points) -- // 
            d3.select(svgRef.current)
                    .selectAll('.tweenPath')
                    .data (spanLocs)
                    .transition( )
                    .duration(duration)
                    .attr ('d', (d, i)  => { 
                        let pathString = `M${d.locs[0][0]},${d.locs[0][1]}` // start 
                       
                        for (let i=1; i<d.locs.length; i++){ 
                          let px = d.locs[i] [0]
                          let py = d.locs[i] [1]

                          pathString += `L${px},${py}`;
                        }
                        pathString += `Z` // end join
                        return pathString
                    })
                    .attr('stroke', 'lightgray')
                    .attr('fill', (d, i) => { 
                        let type = d.phasetype; // 'out';// spanShape[i][0].type
                        return type === "repair" ?  colTheme[0]  : type === "out" ? colTheme[1] : type === "checking" ? colTheme[2] : colTheme[2];
                    })
                    .attr('stroke-width', 0)
                    .attr('opacity', shapeAlpha)    
        }

      function drawSpanLocs ( ) { 
            let r = 1;
            let col = 'gray'
            //-- draw tween points... // 
            // -- start point -- // 
            d3.select(svgRef.current)
                    .selectAll('.tweenLines')
                    .data (spanShape)
                    .selectAll('.tweenStart')
                    .data (d => d)
                    .transition( )
                    .duration(duration)
                    .attr('cx', (d, i) => {
                      // console.log ('start loc = ', d.startLoc, ' ', i)
                      // console.log ('end loc = ',  d.endLoc, ' ', i)
                      return d.startLoc[0]
                    })
                    .attr('cy',  d => d.startLoc[1])
                    .attr ('r', r)
                    .attr ('fill', col)
                    .attr('opacity', 0.7)


            // -- end point -- // 
            d3.select(svgRef.current)
                    .selectAll('.tweenLines')
                    .data (spanShape)
                    .selectAll('.tweenEnd')
                    .data (d => d)
                    .transition( )
                    .duration(duration)
                    .attr('cx', (d, i) => {
                      return d.endLoc[0]
                    })
                    .attr('cy',  d => d.endLoc[1])
                    .attr ('r', r)
                    .attr ('fill', col)
                    .attr('opacity', 0.7)

            // -- line point -- // 
            d3.select(svgRef.current)
                    .selectAll('.tweenLines')
                    .data (spanShape)
                    .selectAll('.tweenLine')
                    .data (d => d)
                    .transition( )
                    .duration(duration)
                    .attr('x1',   d => d.startLoc[0])
                    .attr('y1',   d => d.startLoc[1])
                    .attr('x2',   d => d.endLoc[0])
                    .attr('y2',   d => d.endLoc[1])
                    .attr('stroke-width', 1)

      }
      // --- // 

      function drawCurvePoints ( ) { 
          let c0 = d3.curveNatural; 
          let c1 = d3.curveBundle; 
          let c2 = d3.curveLinear; 
          let c3 = d3.curveStep; 
          let c4 = d3.curveBasis;
          let c5 = d3.curveCardinal
          let c6 = d3.curveCatmullRom; 
          // let c7 = d3.curveMonotone;

          let curvetouse = c6; // shapeType == 'sine' ?  c6: c6


          const curve0 = d3.line( ).curve(curvetouse);

          //console.log ("path type ", pathType)
           // -- set path -- 
          if (pathType == 'curve') { 
              d3.select(svgRef.current)
                .selectAll('.curvePath')
                .data (curvePoints.points)
                .transition( )
                .duration(duration)
                .attr ('d', curve0(curvePoints.points))

          }

          // -- set path -- / 
          // if (pathType == 'line') { 
          //     d3.select(svgRef.current)
          //       .selectAll('.curvePath')
          //       .data ([curvePoints])
          //       .transition( )
          //       .duration(duration)
          //       .attr ('d', (d, i) => {
          //           let pathString = `M${d[0][0]},${d[0][1]}` // start 
                       
          //           for (let i=1; i<d.length; i++){ 
          //                 let px = d[i] [0]
          //                 let py = d[i] [1]
          //                 pathString += `L${px},${py}`;
          //           }
          //           return pathString
          //         })
          
          // }

          // -- draw line -- / 
          d3.select(svgRef.current)
              .selectAll('.curvePath')
              .attr('stroke', theme)
              .attr('fill', 'none')
              .attr('stroke-width', 3)
              .attr('opacity', 0.4)

  
      }


      function drawEventPoints ( ) { 
        //----------------------------
            d3.select(svgRef.current)
                    .selectAll('.eventgroup')
                    .data (eventPoints)
                    .selectAll('.eventpoint0')
                    .data (d => d)
                    .transition( )
                    .duration(duration)
                    .attr ('cx', d => d.startLoc[0])
                    .attr ('cy', d => d.startLoc[1])

           //----------------------------
            d3.select(svgRef.current)
                    .selectAll('.eventgroup')
                    .data (eventPoints)
                    .selectAll('.eventpoint1')
                    .data (d => d)
                    .transition( )
                    .duration(duration)
                    .attr ('cx', d => d.endLoc[0])
                    .attr ('cy', d => d.endLoc[1])

            d3.select(svgRef.current)
                    .selectAll('.eventgroup')
                    .data (eventPoints)
                    .selectAll('.eventpoint2')
                    .data (d => d)
                    .transition( )
                    .duration(duration)
                    .attr ('cx', d => d.endLoc[0])
                    .attr ('cy', d => d.endLoc[1])

            d3.select(svgRef.current)
                    .selectAll('.eventgroup')
                    .data (eventPoints)
                    .selectAll('.eventline')
                    .data (d => d)
                    .transition( )
                    .duration(duration)
                    .attr ('x1', d => d.startLoc[0])
                    .attr ('y1', d => d.startLoc[1])
                    .attr ('x2', d => d.endLoc[0])
                    .attr ('y2', d => d.endLoc[1])


      }

      // ---- //
      const dataDotRoll = (id, event, data) => {
            handleRollOver(event, data);
      };

        const dataDotRollOut = (id, event, data) => {
            handleRollOut (event, data);
      };

      const spanShapeClick = (e, d) => {
         if (layout == 'line') { 
            let  data_temp = [...data];
            data_temp.map (d => d.scale = 0.5)
            data_temp[d.id].scale = 2.5; 
            setData (data_temp)
        }

    };

       const spanShapeClickRestore = (e, d) => {
            let  data_temp = [...data];
            data_temp.map (d => d.scale = 1)
            //data_temp[d.id].scale = 2.5; 
            setData (data_temp)

    };



      const eventItemRoll = (event, d) => {
            console.log ("event: ", d.data.date, ' ', d.data.desc)
      };










   return (

      <g transform={`translate(${0}, ${0}) scale(1)`} ref={svgRef} className="chronoshape">



            <text className="heading" x="1000" y={yoff} style={{ fill: theme }}>
                {title}
            </text>

            
          {/*<EventCurve  id={0} points={eventlocs} />*/}


          {/*TWEEN SHAPE */}
          { spanLocs.map ((d, i) => {
               return <TweenShape 
                        key={i} 
                        id={i} 
                        points = {d}
                        innerR={innerR}
                        onClick={spanShapeClick} 
                    />
                      
          }) }

        {/*EVENT POINTS  (org ) */}
        {eventPoints.map((d, i) => {
            return <EventPoints key={i} id={i} events={d} colList={colList0} onRoll={eventItemRoll} />;
        })}


          {/*TWEEN POINTS */}
          { spanShape.map ((d, i) => {
               return <TweenPoints 
                        key={i} 
                        id={i} 
                        points = {d}
                        innerR={innerR}
                    />
                      
          }) }

          {/*TWEEN CURVE PATH */}
           <CurvePath
              key={0} 
              id={0} 
              points = {curvePoints}

           />


                    
          {/*DATE LINES */}
          { data.map ( (d, i)=> { 
              return <DateLine
                      key={d.id}
                      id ={d.id}
              />


          })}



          {/*DATA DOTS */}
          { data.map ( (d, i)=> { 
              return <circle
                      key= {d.id}
                      id = {d.id}
                      cx = {-100}
                      cy = {500}
                      r  = {1}
                      opacity ={0}
                      fill={theme}
                      className={'datadot'}
                      onMouseOver={(event) => dataDotRoll(d.id, event, d)}
                      onMouseOut={(event) => dataDotRollOut(d.id, event, d)}


              />


          })}


        { yrCycle.map ( (d, i)=> { 
              return <YrCycleLine
                    key={d.id}
                    id={d.id}
                />


          })}




          {/*CENTRE CIRCLE */}
          <CentreCircle id={0}/>

          {/*BASE LINE */}
          <BaseLine id={0} ypos={innerR}/>

          {/*LABELS*/}
          { data.map ((d, i) => {
              return <Labels 
                        key={d.id} 
                        id={d.id}
                        name={d.date_from}
                    />
                      
          }) }

        

      </g>

    )


};


// ------------------------ // 

const EventCurve = ({id, points} ) => { 


    let c0 = d3.curveNatural; 
    let c1 = d3.curveBundle; 
    let c2 = d3.curveLinear; 
    let c3 = d3.curveStep; 
    let c4 = d3.curveBasis; // ??? 
    let c5 = d3.curveCardinal
    let c6 = d3.curveCatmullRom; 

    const linegenerator0= d3.line( )
            .x(d => d.x)
            .y(d => d.y)
            .curve(c2);

    const linegenerator1 = d3.line( )
            .x(d => d.x)
            .y(d => d.y)
            .curve(c6);
    
    const d3pathString0 = linegenerator0(points);
    const d3pathString1 = linegenerator1(points);

    // -- quadratic path -- // 
    let start = { x:points[0].x, y:points[0].y}; 
    let cnl0 =    { x:points[1].x, y:points[1].y};
    let end =   { x:points[2].x, y:points[2].y}; 
    let quadstring0 = `M${start.x} ${start.y} Q${cnl0.x} ${cnl0.y} ${end.x} ${end.y}`


    let q0 =  { x:points[0].x, y:points[0].y}; 
    let q1 =    { x:points[1].x, y:points[1].y};
    let q2 =   { x:points[2].x, y:points[2].y}; 
    let q3 =   { x:points[3].x, y:points[3].y}; 
    let q4 =   { x:points[4].x, y:points[4].y}; 
    let quadstring1 = `M${q0.x} ${q0.y} Q${q1.x} ${q1.y} ${q2.x} ${q2.y} Q${q3.x} ${q3.y} ${q4.x} ${q4.y} `



    for (let i=1; i<points.length; i++){ 
          let px = points[i].x
          let py = points[i].y
          //pathstring += `L${px},${py}`;
    }


    return (
        <g>
        {/*d3path */}
         <path 
            d={d3pathString0} 
            stroke="gray" 
            strokeWidth = {5}
            fill='none' 
         />
        {/*d3 path*/}
        <path 
            d={d3pathString1} 
            stroke="red" 
            strokeWidth = {0}
            fill='none' 
         />

        <path 
            d={quadstring1} 
            stroke="orange" 
            strokeWidth = {4}
            fill='none' 
         />

           <path d="M 10 315
                M 80 215
                A 30 50 0 0 1 162.55 162.45
                M 172.55 152.45
                A 50 50 -15 0 1 215.1 109.9
                L 315 10" 
           stroke="black" fill="red" stroke-width="2" fill-opacity="0.5"/>




        </g>

    )
}

const Points = ( {id, fill, innerR, dist}) => { 

  // -- for each shape return 4 points in a group --/
  return (
    <g key={id} fill={fill}>
      <circle
        cx={0}
        cy={innerR}
        r={5}  
        fill="red"
        className="point0"
      />
      
      <circle
        cx={0}
        cy={innerR + dist}
        r={5}  
        fill="orange"
        className="point1"
      />

      <circle
        cx={0}
        cy={innerR}
        r={5}  
        fill="red"
        className="point2"
      />

      <circle
        cx={0}
        cy={innerR + dist}
        r={5}  
        fill="orange"
        className="point3"
      />

      <circle
        cx={0}
        cy={0}
        r={1}  
        fill="gray"
        className="base0"
      />

        <circle
        cx={0}
        cy={0}
        r={1}  
        fill="gray"
        className="base1"
      />


    </g>
    );

}

const PathShape = ({id}) => { 
  return ( 
      <path 
        className ='pathshape'
        d = {`M 0 0 
              H 1 
              V 1 
              H 1 
              L 0 0`}
      />

    )
}


const CentreCircle = ({id}) => { 
    return ( 
      <circle  
          className='radius'  
          stroke={'gray'}
          cx={1000}
          cy={0}
          r = {300}
          opacity={0}
        />
      )

}

// one line per shar ?? 
const DateLine = ({id}) => { 

  return ( 

    <g key={id}>

      <line 
        className ='dateline'
        x1 ={0}
        y1 ={0}
        x2 ={0}
        y2 ={0}
        stroke='black'
        strokeWidth={3}
        opacity={0.5}
      />

        <line 
          className ='thinline'
          x1 ={0}
          y1 ={0}
          x2 ={0}
          y2 ={0}
          stroke='black'
          strokeWidth={1}
          opacity={0.1}
      />

        <line 
          className ='thinline2'
          x1 ={0}
          y1 ={0}
          x2 ={ 0}
          y2 ={0}
          stroke='black'
          strokeWidth={1}
          opacity={0.1}
      />
    </g>
    )

}

const BaseLine = ({ypos}) => { 

  return ( 
    <line 
      className ='baseline'
      x1 ={0}
      y1 ={ypos}
      x2 ={20}
      y2 ={ypos}
      stroke='black'
      strokeWidth={0.5}
      opacity={0.1}

      />
    )

}

const Labels = ({id, name} ) => { 
   return ( 
      <g transform = "rotate(0) translate(0 0)" className="label">
        <text x="0" y="0">{name}</text>
      </g>
    )

}

const YrCycleLine = (id ) => { 
   return ( 
      <g transform = "translate(1000 0) rotate(10) " className="yrcycleline">
        <line 
         x1={0}
         y1={0}
         x2={0}
         y2={-500}
         stroke='gray'
         strokeWidth={.5}
        />
      </g>
    )

}

const ArcShape  = (id) => { 
  return (

    <g transform= {`translate(0, 0) scale(1)`}>
        <path
          className ='archshape'
          // this is a comment 

          d = {`M 30 30 
                A 0 0 0 0 1
                  0 0`}
        
          stroke = {"red"}
          fill = {"none"}
          strokeWidth={10}

        />
    </g>


  )


}

const TweenShape = ( {id, points, innerR, onClick}) => { 
    // the points are in order from start to end.. 
    // get the initital points.. (THIS NEEDS TO BE IMPROVED)
    //console.log ("tween shape points = ", points)
    let pathString = ' '; //`M 0 0 L 0 innerR`

    return (
      <g key={id} className={"tweenShape"} >

          <path 
              className ='tweenPath'
              d = {pathString}
              stroke = {"red"}
              fill = {"none"}
              strokeWidth={0}
              opacity={0}
              onMouseDown={(event) => onClick(event, points )}  // Pass the event and relevant data

            /> 
      </g>
    );

}

const TweenPoints = ( {id, points, innerR}) => { 
  //console.log ("points in = ", points);
  return (
      <g key={id} className={"tweenLines"} >

         { points.map ((d, i) => {
              return <g key={i} id={i} className="tweenGroup">
                  <circle  
                      className={'tweenStart'}
                       cx={0}
                       cy={innerR}
                       r={10}
                       opacity={0}
                  />
                   <circle  
                      className={'tweenEnd'}
                       cx={0}
                       cy={innerR }
                       r= {10}
                      opacity={0}
                  />
                   <line  
                      className={'tweenLine'}
                      x1 ={0}
                      y1 ={innerR}
                      x2 ={0}
                      y2 ={innerR}
                      stroke={"black"}
                      strokeWidth= {1}
                  />
              </g>
                        
            }) }
        
      </g>
       
    );

}

const CurvePath = ({id, points}) => { 
  //console.log ("curve points = ", points)
  let pathString = 'M 100 100 '; //`M 0 0 L 10 10 L 300 400 L 100 900 Z`
  return (
     <g key={id} className={'curveShape'} >
        <path 
            className ='curvePath'
            d = {pathString}
            stroke = {"blue"}
            fill = {"none"}
            strokeWidth={1}
          /> 

      </g>
    
    );

}

const EventPoints = ({ id, events, colList, onRoll }) => {
  //console.log('incoming events = ', events);

  return (
    <g key={id} colList={colList} className={'eventgroup'}>
      {events.map((d, i) => (
        <g>


        {/* small circle (base) */}
        <circle
          className='eventpoint0'
          cx={1500}
          cy={100}
          r={5}
          fill={'brown'}
        />

        {/* larger outer circle*/}
         <circle
          className='eventpoint1'
          cx={1500}
          cy={100}
          r={10}
           fill={'brown'}
          onMouseEnter={(event) => onRoll(event, d )}  // Pass the event and relevant data

        />

        {/* smaller inner circle*/}
        <circle
          className='eventpoint2'
          cx={1500}
          cy={100}
          r={5}
           fill={'brown'}

        />

        <line 
            className='eventline'
            x1 ={0}
            y1 ={0}
            x2 ={100}
            y2 ={100}
            stroke = {"brown"}
            strokeWidth={1.5}
          />



        </g>




      ))}
    </g>
  );
};




export default ChronoShape;





// ----------------------- // 
// --- some MATH FUNCTIONS  --- // 

function getSineHeight (angle, amp) { 
    let h = Math.sin (toRadians(angle))* amp;
    //let x = Math.sin (toRadians(a))* amp; 
    //let y = Math.cos (toRadians(a))* amp;
    //return [x, y]
    return h;
}
function calculateIntervals(startDate, endDate, months) {
  let intervals = 0;
  let currentDate = new Date(startDate);

  while (currentDate < endDate) {
    currentDate.setMonth(currentDate.getMonth() + months);
    intervals++;
  }

  return intervals;
}

// ----------------------- // 

const toRadians = (degrees, precision = 2) => {
      return parseFloat(((parseFloat(degrees) * Math.PI) / 180).toFixed(precision));
};

// ----------------------- // 

function toPointObjRect (x0, y0, x1, y1) { 
      let p0 = [x0, y0];
      let p1 = [x0, y1];
      let p2 = [x1, y0];
      let p3 = [x1, y1];

      let obj = {p0:p0, p1:p1, p2:p2, p3:p3}

                  
      return obj; 
}

// ----------------------- // 
// divide into a set number of steps
function lerp(start, end, steps) {
  const stepSize = (end - start) / steps;
  const lerpValues = [];

  for (let i = 0; i <= steps; i++) {
    const lerpValue = start + stepSize * i;
    lerpValues.push(lerpValue);
  }

  return lerpValues;
}

function lerpByAmt (start, end, amt) { 
    // get the number of steps // 
    let steps = (end - start) / amt; 
    let lerpValues = []; 

    for (let i = 0; i <= steps; i++) {
        const lerpValue = start + amt * i;
        lerpValues.push(lerpValue);
    }

  return lerpValues;



}

