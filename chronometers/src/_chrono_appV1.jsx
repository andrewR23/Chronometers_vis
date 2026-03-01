import React, { useEffect, useRef, useState } from 'react';

import Slider from '@mui/material/Slider';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
//

import { createTheme, ThemeProvider } from '@mui/material/styles';
import { grey } from '@mui/material/colors';
import { blueGrey } from '@mui/material/colors';

import Tooltip from './_tooltip';


// components
// import ChronoShape   from './_chrono.js'; // v2 working v3 working v5 working v6 working
// basic? 
//import ChronoShape   from './_chrono7.js'//5b.js'; // v2 working v3 working v5 working v6 working

//import ChronoShape   from './_chrono7c_intervals.js'//5b.js'; // v2 working v3 working v5 working v6 working
//import ChronoAll   from './_chrono6.js'//5b.js'; // v2 working v3 working v5 working v6 working


import ChronoShape   from './_chrono9.js'//5b.js'; // v2 working v3 working v5 working v6 working


const guitheme = createTheme({
  palette: {
    primary: { main: blueGrey[200]},
    secondary: {main: '#11cb5f'},
  },
});

import './styles.css'; // Import your custom CSS file

let datasource = [ 
    { id: 0, date: 1800, r: 100, dir: 'to'},
    { id: 1, date: 1820, r: 100, dir: 'from'},
    { id: 2, date: 1822, r: 20,  dir: 'to'}, 
    { id: 3, date: 1850, r: 20,  dir: 'from'},
]



let d_repair = -50; 
let d_check = -130; 
let d_out = 200; 
// a description of phases -- 
let datapoints = [ 
    { id: 0, dir: 'to',     location: 'Mr Arnold',      phase_type: 'repair',               dist: d_repair,         date_from: "1841-01-01", date_to:"1842-11-01",
         // events: [{ date: '1841-09-28', desc: 'this is an event'}, ]
    },
    { id: 1, dir: 'from',   location: 'Mr Arnold',      phase_type: 'checking-post repair', dist: d_check,          date_from: "1841-11-01", date_to:"1841-11-22",
        events: [ ]
    },
    { id: 2, dir: 'to',     location: 'Thalia',         phase_type: 'out',                  dist: d_out*0.4,            date_from: "1841-11-22", date_to:"1846-11-22",
        events: [ 
                // { date: '1842-11-24', desc: 'this is an event', dist: 100},
                // { date: '1844-06-23', desc: 'this is an event', dist: 100},
                // { date: '1846-04-04', desc: 'this is an event', dist: 260},
        ]


    },
    { id: 3, dir: 'from',   location: 'Portsmouth',     phase_type: 'checking-post voyage', dist: d_check,          date_from: "1846-05-04", date_to:"1847-05-12"},
    { id: 4, dir: 'to',     location: 'C Frodsham',     phase_type: 'repair',               dist: d_repair,         date_from: "1846-05-12", date_to:"1846-08-03"},
    { id: 5, dir: 'from',   location: 'C Frodsham',     phase_type: 'checking',             dist: d_check,          date_from: "1846-08-03", date_to:"1846-09-08"},
    { id: 6, dir: 'from',   location: 'C Frodsham',     phase_type: 'out',                  dist: d_out*0.4,            date_from: "1846-09-08", date_to:"1850-08-14"},
    { id: 7, dir: 'from',   location: 'C Frodsham',     phase_type: 'checking',             dist: d_check,          date_from: "1850-08-14", date_to:"1850-09-03"},
    { id: 8, dir: 'from',   location: 'C Frodsham',     phase_type: 'repair',               dist: d_repair,         date_from: "1850-09-03", date_to:"1851-03-17"},
    { id: 9, dir: 'from',   location: 'C Frodsham',     phase_type: 'checking',             dist: d_check,          date_from: "1851-03-17", date_to:"1851-12-18"},
    { id: 10, dir: 'from',  location: 'C Frodsham',     phase_type: 'out',                  dist: d_out*0.4,            date_from: "1851-12-31", date_to:"1856-06-23"},
    { id: 11, dir: 'from',  location: 'C Frodsham',     phase_type: 'checking',             dist: d_check,          date_from: "1856-06-23", date_to:"1856-06-30"},
    { id: 12, dir: 'from',  location: 'C Frodsham',     phase_type: 'repair',               dist: d_repair,         date_from: "1856-06-30", date_to:"1857-08-17"},
    { id: 13, dir: 'from',  location: 'C Frodsham',     phase_type: 'checking',             dist: d_check,          date_from: "1857-08-17", date_to:"1857-09-26"},
    { id: 14, dir: 'from',  location: 'C Frodsham',     phase_type: 'out',                  dist: d_out*0.4,            date_from: "1857-09-26", date_to:"1859-02-15"},
    { id: 15, dir: 'from',  location: 'C Frodsham',     phase_type: 'checking',             dist: d_check,          date_from: "1859-02-15", date_to:"1859-02-21"},
    { id: 16, dir: 'from',  location: 'C Frodsham',     phase_type: 'repair',               dist: d_repair,         date_from: "1859-02-21", date_to:"1859-08-15"}
 ]


let datapointsOLD = [ 
    { id: 2, dir: 'to',     location: 'Thalia',         phase_type: 'out',                  dist: d_out*0.8,            date_from: "1840-01-01", date_to:"1840-09-30"},
    { id: 3, dir: 'from',   location: 'Portsmouth',     phase_type: 'checking-post voyage', dist: d_check,          date_from: "1840-10-01", date_to:"1840-12-31"},
    { id: 4, dir: 'to',     location: 'Thalia',         phase_type: 'out',                  dist: d_out*0.8,            date_from: "1841-01-01", date_to:"1841-10-30"},
    { id: 5, dir: 'from',   location: 'Portsmouth',     phase_type: 'checking-post voyage', dist: d_check,          date_from: "1841-11-30", date_to:"1841-12-31"}
]

let molyneux2354 = [ 

    { id:0, dir:'to', location:'Mr Cribb', phase_type: 'repair', dist: d_repair, date_from:"1856-12-08", date_to:"1857-01-16"},
    { id:1, dir:'to', location:'Mr Cribb', phase_type: 'check',  dist: d_check,  date_from:"1857-01-16", date_to:"1857-02-14"},
    { id:2, dir:'to', location:'Devonport', phase_type: 'out',    dist: d_out *.6,    date_from:"1857-02-14", date_to:"1859-11-03"},
    { id:3, dir:'to', location:'Mr Cribb', phase_type: 'check',  dist: d_check,  date_from:"1859-11-03", date_to:"1859-11-07"},
    { id:4, dir:'to', location:'Mr Cribb', phase_type: 'repair', dist: d_repair, date_from:"1859-11-07", date_to:"1860-01-02"},
    { id:5, dir:'to', location:'Mr Cribb', phase_type: 'check',  dist: d_check,  date_from:"1860-01-02", date_to:"1860-03-02"},
    { id:6, dir:'to', location:'HMS Firefly', phase_type: 'out',    dist: d_out *1.1,    date_from:"1860-03-02", date_to:"1861-09-18"},
    { id:7, dir:'to', location:'Devonport', phase_type: 'check',  dist: d_check,  date_from:"1861-09-18", date_to:"1861-09-23"},
    { id:8, dir:'to', location:'Mr Arnold', phase_type: 'repair', dist: d_repair, date_from:"1861-09-23", date_to:"1861-12-02"},
    { id:9, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1861-12-02", date_to:"1862-04-28"},
    { id:10, dir:'to',location:'Mr Arnold', phase_type: 'out',    dist: d_out*.6,    date_from:"1862-04-28", date_to:"1866-11-21"},
    { id:11, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1866-11-21", date_to:"1866-11-26"},
    { id:12, dir:'to', location:'Mr Arnold', phase_type: 'repair',  dist: d_repair,  date_from:"1866-11-26", date_to:"1867-03-04"},
    { id:13, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1867-03-04", date_to:"1867-09-04"},
    { id:14, dir:'to',location:'Mr Arnold', phase_type: 'out',    dist: d_out*1.1,    date_from:"1867-09-04", date_to:"1871-09-04"},
    { id:15, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1871-09-04", date_to:"1871-09-25"},
    { id:16, dir:'to', location:'Mr Arnold', phase_type: 'repair',  dist: d_repair,  date_from:"1871-09-25", date_to:"1877-06-04"},
    { id:17, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1877-06-04", date_to:"1877-12-11"},
    { id:18, dir:'to',location:'Mr Arnold', phase_type: 'out',    dist: d_out*1.1,    date_from:"1877-12-11", date_to:"1881-11-15",
        events: [ 
                { date: '1878-11-24', desc: 'this is an event', dist: 0},
                { date: '1880-11-24', desc: 'this is an event', dist: 60},
        ]

    },
    { id:19, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1881-11-15", date_to:"1881-12-19"},
    { id:20, dir:'to', location:'Mr Arnold', phase_type: 'repair',  dist: d_repair,  date_from:"1881-12-19", date_to:"1882-04-17"},
    { id:21, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1882-04-17", date_to:"1882-10-02"},
    { id:22, dir:'to',location:'Mr Arnold', phase_type: 'out',    dist: d_out*1.4,    date_from:"1882-10-02", date_to:"1886-03-08"},
    { id:23, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1886-03-08", date_to:"1886-04-06"},
    { id:24, dir:'to', location:'Mr Arnold', phase_type: 'repair',  dist: d_repair,  date_from:"1886-04-06", date_to:"1887-06-27"},
    { id:25, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1887-06-27", date_to:"1887-09-12"},
    { id:26, dir:'to', location:'Mr Arnold', phase_type: 'repair',  dist: d_repair,  date_from:"1887-09-12", date_to:"1888-04-25"},
    { id:27, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1888-04-25", date_to:"1888-04-30"},
    { id:28, dir:'to', location:'Mr Arnold', phase_type: 'repair',  dist: d_repair,  date_from:"1888-04-30", date_to:"1888-10-08"},
    { id:29, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1888-10-08", date_to:"1889-09-23"},
    { id:30, dir:'to', location:'Mr Arnold', phase_type: 'repair',  dist: d_repair,  date_from:"1889-09-23", date_to:"1890-05-19"},
    { id:31, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1890-05-19", date_to:"1890-07-26"},
    // { id:32, dir:'to', location:'Mr Arnold', phase_type: 'out',  dist: d_out,  date_from:"1890-07-26", date_to:"1920-06-17"},
    // { id:33, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1920-06-17", date_to:"1928-07-31"},
    // { id:34, dir:'to', location:'Mr Arnold', phase_type: 'out',  dist: d_out,  date_from:"1928-07-31", date_to: "1928-11-27"},
    // { id:35, dir:'to', location:'Mr Arnold', phase_type: 'check',  dist: d_check,  date_from:"1928-11-27", date_to: "1931-01-03"},


]


// -- test some data using months instead of years for the span.. -- 
// let datapointsMonths = [ 
//     { id: 0, type: 'to', person: 'Mr Arnold',  date_full: "", outerH: -40,       date0: 1800, date1: 1850}


// ]

let datapointsYrs = [ 
    { id: 0, datestart: 1846, from: 'ro',  to: 'hms boxer', dateend: 1850, type: 'voyage'},
    { id: 1, datestart: 1850, from: 'ro',  to: 'ro',        dateend: 1851, type: 'checking and rating'},
    { id: 2, datestart: 1851, from: 'ro',  to: 'maker',     dateend: 1852, type: 'repair'}
]


const App = () => {
    // get data and set data.. 
    const [dateRange, setDateRange] =   useState(35); // range value -- //
    const [layout, setLayout] = useState ('line'); // set state for layout (line, fan, compress)
    const [shapeType, setShapeType] = useState('arc')
    const [shapeAlpha, setShapeAlpha] = useState(0.4)

    const [pathType, setPathtype] = useState('curve')


    const [tooltip, setTooltip] = useState({ show:false, x:0, y:0, content:'...' });


    // const [data, setData] = useState(datasource)
    // const [dataPoints, setDataPoints] = useState(datapoints)



    useEffect (()=> { 
    

    }, [])


   

    // -- slider change 
    const handleSliderChange = (event, range) => {
        setDateRange(range);
    };
    
    // -- slider end  
    const handleSliderEnd = (event, range) => {

    }

    // -- toggle shape type --  
    const toggleShapeType = () => {
            setShapeType(shapeType === 'sine' ? 'arc' : 'sine');
    };

     const toggleShapeAlpha = () => {
            setShapeAlpha(shapeAlpha === 0.4 ? 0 : 0.4);
    };


      // -- toggle path type --  
    const togglePathType = () => {
            setPathtype(pathType === 'curve' ? 'line' : 'curve');
    };

    function addScale (data ) { 
        data.forEach (d => {
            d.scale = 1; 
        })
        return data; 
    }
    //---- //
    function handleRollOver (e, d){ 
        const mouseX = event.clientX;
        const mouseY = event.clientY + window.scrollY;
        const val = d.location
        setTooltip({ show: true, x : mouseX+30, y: mouseY+10, content: `${val}` });
    }

    function handleRollOut ( ) { 
        setTooltip({ show: false, x : 0, y: 0, content: `...` });
    }


  

  return (
    <div style={{ padding: '30px' }}>
      <div>06-12-23 </div>  
       <ThemeProvider theme={guitheme}>
           <div className="slider-container">
                <Slider
                      size="small"
                      value={dateRange}
                      onChange={handleSliderChange}
                      onChangeCommitted={handleSliderEnd}
                      getAriaLabel={() => 'date range'}
                      min={1}
                      max={50}
                      step={1}
                      valueLabelDisplay="on"
                      valueLabelFormat={(value) => `${value} year cycle`}
            valuelabelcomponent={(props) => (
          <span>
            {props.value} years
          </span>
        )}
                />
            </div>

            <div className="form-container"> 
                <Button variant="text" onClick={() => setLayout('line')}>  Timeline VIEW  </Button> 
                <Button variant="text" onClick={() => setLayout('fan')}>Cycle View    </Button> 
                {/*<Button variant="text" onClick={() => setLayout('compress')}>compress</Button> */}
                <Button variant="text" onClick={toggleShapeType}>Shape Type  </Button> 
                <Button variant="text" onClick={toggleShapeAlpha}>Show/Hide Fill  </Button> 



            </div>


             <svg width="1500" height="800">
                   <rect width="100%" height="100%" fill="OldLace" />

    {/*            <g transform={`translate(${0}, ${0}) scale(${1})`}>
                    <ChronoAll data={datapoints} layout={layout} />
                    
                </g>*/}



                <g transform={`translate(${50}, ${400}) scale(${.6})`}>
                    <ChronoShape datainit={datapoints} 
                                layout={layout} 
                                shapeType = {shapeType} 
                                shapeAlpha ={shapeAlpha}
                                handleRollOver={handleRollOver}
                                handleRollOut={handleRollOut}  
                                pathType = {pathType} 
                                date= {dateRange} 
                                dateRange= {[1841, 1860]} 
                                dateRangeLine = {[1841, 1890]}
                                title={"ARNOLD 374"} 
                                theme = {'silver'} 
                                yoff = {-20} />
                </g>


{/*this is a comment dates - 1856 to 1891*/}
            <g transform={`translate(${50}, ${400}) scale(${.6})`}>
                  <ChronoShape datainit={molyneux2354} 
                                layout={layout} 
                                shapeType = {shapeType} 
                                shapeAlpha ={shapeAlpha} 
                                handleRollOver={handleRollOver}
                                handleRollOut={handleRollOut} 
                                pathType = {pathType} 
                                date= {dateRange} 
                                dateRange= {[1857, 1890]} 
                                dateRangeLine = {[1841, 1890]}
                                title={"MOLYNEUX 2354"} 
                                theme = {'red'} 
                                yoff={10}/>
                </g>
             </svg>
             

       </ThemeProvider>

       {tooltip.show && <Tooltip x={tooltip.x} y={tooltip.y} content={tooltip.content} />}


    </div>
  );
};

export default App;